import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../common/prisma';
import {
  Deal,
  DealStatus,
  EscrowTransaction,
  EscrowTransactionType,
  EscrowTransactionStatus,
  Wallet,
} from '@zanza/database';

export interface CreateEscrowDto {
  dealId: string;
  amountCents: number;
  currency?: string;
}

export interface ReleaseEscrowDto {
  dealId: string;
  toUserId: string;
}

export interface RefundEscrowDto {
  dealId: string;
  reason?: string;
}

export interface WalletBalance {
  userId: string;
  balanceCents: number;
  currency: string;
}

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private readonly platformFeePercent: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    this.platformFeePercent = this.config.get<number>('PLATFORM_FEE_PERCENT', 10);
  }

  /**
   * Create an escrow deposit for a deal
   */
  async createEscrow(dto: CreateEscrowDto): Promise<EscrowTransaction> {
    const deal = await this.prisma.deal.findUnique({
      where: { id: dto.dealId },
    });

    if (!deal) {
      throw new NotFoundException('Deal not found');
    }

    if (deal.status !== DealStatus.CONTRACT_SIGNED) {
      throw new BadRequestException(
        'Deal must be in CONTRACT_SIGNED status to create escrow',
      );
    }

    // Check if escrow already exists
    const existingEscrow = await this.prisma.escrowTransaction.findFirst({
      where: {
        dealId: dto.dealId,
        type: EscrowTransactionType.DEPOSIT,
        status: { in: [EscrowTransactionStatus.PENDING, EscrowTransactionStatus.COMPLETED] },
      },
    });

    if (existingEscrow) {
      throw new BadRequestException('Escrow already exists for this deal');
    }

    // Create escrow transaction
    const escrowTx = await this.prisma.escrowTransaction.create({
      data: {
        dealId: dto.dealId,
        type: EscrowTransactionType.DEPOSIT,
        amountCents: dto.amountCents,
        currency: dto.currency ?? 'EUR',
        status: EscrowTransactionStatus.PENDING,
        metadata: {
          createdBy: deal.scoutUserId,
          platformFeePercent: this.platformFeePercent,
        },
      },
    });

    this.logger.log(`Created escrow ${escrowTx.id} for deal ${dto.dealId}`);

    // In stub mode, auto-complete the deposit
    if (this.config.get<string>('PSP_PROVIDER') === 'stub') {
      return this.completeEscrowDeposit(escrowTx.id);
    }

    return escrowTx;
  }

  /**
   * Complete an escrow deposit (called by payment webhook or stub)
   */
  async completeEscrowDeposit(escrowTxId: string): Promise<EscrowTransaction> {
    const escrowTx = await this.prisma.escrowTransaction.update({
      where: { id: escrowTxId },
      data: {
        status: EscrowTransactionStatus.COMPLETED,
        completedAt: new Date(),
      },
    });

    // Update deal status
    await this.prisma.deal.update({
      where: { id: escrowTx.dealId },
      data: {
        status: DealStatus.ESCROWED,
        escrowRef: escrowTxId,
      },
    });

    // Record state transition
    await this.prisma.dealStateHistory.create({
      data: {
        dealId: escrowTx.dealId,
        fromState: DealStatus.CONTRACT_SIGNED,
        toState: DealStatus.ESCROWED,
        reason: 'Escrow deposit completed',
      },
    });

    this.logger.log(`Escrow deposit ${escrowTxId} completed`);
    return escrowTx;
  }

  /**
   * Release escrow to the skilled user after successful outcome
   */
  async releaseEscrow(dto: ReleaseEscrowDto): Promise<EscrowTransaction> {
    const deal = await this.prisma.deal.findUnique({
      where: { id: dto.dealId },
      include: { escrowTransactions: true },
    });

    if (!deal) {
      throw new NotFoundException('Deal not found');
    }

    if (deal.status !== DealStatus.OUTCOME_CONFIRMED) {
      throw new BadRequestException(
        'Deal must be in OUTCOME_CONFIRMED status to release escrow',
      );
    }

    // Find the deposit transaction
    const deposit = deal.escrowTransactions.find(
      (tx) =>
        tx.type === EscrowTransactionType.DEPOSIT &&
        tx.status === EscrowTransactionStatus.COMPLETED,
    );

    if (!deposit) {
      throw new BadRequestException('No completed deposit found');
    }

    // Calculate platform fee
    const feeAmount = Math.floor(deposit.amountCents * (this.platformFeePercent / 100));
    const payoutAmount = deposit.amountCents - feeAmount;

    // Create release transaction
    const releaseTx = await this.prisma.escrowTransaction.create({
      data: {
        dealId: dto.dealId,
        type: EscrowTransactionType.RELEASE,
        amountCents: payoutAmount,
        currency: deposit.currency,
        status: EscrowTransactionStatus.PENDING,
        metadata: {
          depositTxId: deposit.id,
          feeAmount,
          recipientUserId: dto.toUserId,
        },
      },
    });

    // Create fee transaction
    await this.prisma.escrowTransaction.create({
      data: {
        dealId: dto.dealId,
        type: EscrowTransactionType.FEE,
        amountCents: feeAmount,
        currency: deposit.currency,
        status: EscrowTransactionStatus.COMPLETED,
        completedAt: new Date(),
        metadata: { depositTxId: deposit.id },
      },
    });

    // In stub mode, auto-complete
    if (this.config.get<string>('PSP_PROVIDER') === 'stub') {
      return this.completeEscrowRelease(releaseTx.id);
    }

    return releaseTx;
  }

  /**
   * Complete escrow release (credit wallet)
   */
  async completeEscrowRelease(releaseTxId: string): Promise<EscrowTransaction> {
    const releaseTx = await this.prisma.escrowTransaction.findUnique({
      where: { id: releaseTxId },
      include: { deal: true },
    });

    if (!releaseTx) {
      throw new NotFoundException('Release transaction not found');
    }

    const metadata = releaseTx.metadata as Record<string, unknown>;
    const recipientUserId = metadata.recipientUserId as string;

    // Update release transaction
    const completedTx = await this.prisma.escrowTransaction.update({
      where: { id: releaseTxId },
      data: {
        status: EscrowTransactionStatus.COMPLETED,
        completedAt: new Date(),
      },
    });

    // Credit wallet
    await this.creditWallet(recipientUserId, releaseTx.amountCents, releaseTx.currency);

    // Create payout transaction
    await this.prisma.escrowTransaction.create({
      data: {
        dealId: releaseTx.dealId,
        type: EscrowTransactionType.PAYOUT,
        amountCents: releaseTx.amountCents,
        currency: releaseTx.currency,
        status: EscrowTransactionStatus.COMPLETED,
        completedAt: new Date(),
        metadata: { releaseTxId: releaseTxId, recipientUserId },
      },
    });

    // Update deal to completed
    await this.prisma.deal.update({
      where: { id: releaseTx.dealId },
      data: {
        status: DealStatus.COMPLETED,
        completedAt: new Date(),
        feeAmount: (metadata.feeAmount as number) / 100,
      },
    });

    // Record state transition
    await this.prisma.dealStateHistory.create({
      data: {
        dealId: releaseTx.dealId,
        fromState: DealStatus.OUTCOME_CONFIRMED,
        toState: DealStatus.COMPLETED,
        reason: 'Escrow released and payout completed',
      },
    });

    this.logger.log(`Escrow release ${releaseTxId} completed, payout to ${recipientUserId}`);
    return completedTx;
  }

  /**
   * Refund escrow to the scout user
   */
  async refundEscrow(dto: RefundEscrowDto): Promise<EscrowTransaction> {
    const deal = await this.prisma.deal.findUnique({
      where: { id: dto.dealId },
      include: { escrowTransactions: true },
    });

    if (!deal) {
      throw new NotFoundException('Deal not found');
    }

    // Find the deposit
    const deposit = deal.escrowTransactions.find(
      (tx) =>
        tx.type === EscrowTransactionType.DEPOSIT &&
        tx.status === EscrowTransactionStatus.COMPLETED,
    );

    if (!deposit) {
      throw new BadRequestException('No completed deposit found');
    }

    // Create refund transaction
    const refundTx = await this.prisma.escrowTransaction.create({
      data: {
        dealId: dto.dealId,
        type: EscrowTransactionType.REFUND,
        amountCents: deposit.amountCents,
        currency: deposit.currency,
        status: EscrowTransactionStatus.PENDING,
        metadata: {
          depositTxId: deposit.id,
          reason: dto.reason,
          recipientUserId: deal.scoutUserId,
        },
      },
    });

    // In stub mode, auto-complete
    if (this.config.get<string>('PSP_PROVIDER') === 'stub') {
      return this.completeRefund(refundTx.id);
    }

    return refundTx;
  }

  /**
   * Complete refund
   */
  async completeRefund(refundTxId: string): Promise<EscrowTransaction> {
    const refundTx = await this.prisma.escrowTransaction.findUnique({
      where: { id: refundTxId },
      include: { deal: true },
    });

    if (!refundTx) {
      throw new NotFoundException('Refund transaction not found');
    }

    const metadata = refundTx.metadata as Record<string, unknown>;
    const recipientUserId = metadata.recipientUserId as string;

    // Update refund transaction
    const completedTx = await this.prisma.escrowTransaction.update({
      where: { id: refundTxId },
      data: {
        status: EscrowTransactionStatus.COMPLETED,
        completedAt: new Date(),
      },
    });

    // Credit wallet
    await this.creditWallet(recipientUserId, refundTx.amountCents, refundTx.currency);

    // Update deal status
    await this.prisma.deal.update({
      where: { id: refundTx.dealId },
      data: { status: DealStatus.REFUNDED },
    });

    // Record state transition
    await this.prisma.dealStateHistory.create({
      data: {
        dealId: refundTx.dealId,
        fromState: refundTx.deal.status,
        toState: DealStatus.REFUNDED,
        reason: metadata.reason as string || 'Escrow refunded',
      },
    });

    this.logger.log(`Refund ${refundTxId} completed to ${recipientUserId}`);
    return completedTx;
  }

  /**
   * Get wallet balance for a user
   */
  async getWalletBalance(userId: string): Promise<WalletBalance> {
    let wallet = await this.prisma.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) {
      wallet = await this.prisma.wallet.create({
        data: { userId, balanceCents: 0 },
      });
    }

    return {
      userId: wallet.userId,
      balanceCents: wallet.balanceCents,
      currency: wallet.currency,
    };
  }

  /**
   * Credit a user's wallet
   */
  private async creditWallet(
    userId: string,
    amountCents: number,
    currency: string,
  ): Promise<Wallet> {
    return this.prisma.wallet.upsert({
      where: { userId },
      update: {
        balanceCents: { increment: amountCents },
      },
      create: {
        userId,
        balanceCents: amountCents,
        currency,
      },
    });
  }

  /**
   * Get escrow transactions for a deal
   */
  async getDealTransactions(dealId: string): Promise<EscrowTransaction[]> {
    return this.prisma.escrowTransaction.findMany({
      where: { dealId },
      orderBy: { createdAt: 'asc' },
    });
  }

  /**
   * Get all transactions for a user
   */
  async getUserTransactions(userId: string): Promise<EscrowTransaction[]> {
    // Get all deals where user is participant
    const deals = await this.prisma.deal.findMany({
      where: {
        OR: [{ scoutUserId: userId }, { skilledUserId: userId }],
      },
      select: { id: true },
    });

    const dealIds = deals.map((d) => d.id);

    return this.prisma.escrowTransaction.findMany({
      where: { dealId: { in: dealIds } },
      orderBy: { createdAt: 'desc' },
    });
  }
}
