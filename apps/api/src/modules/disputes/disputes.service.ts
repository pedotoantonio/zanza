import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma';
import {
  Dispute,
  DisputeEvidence,
  DisputeStatus,
  DisputeCategory,
  DisputeDecision,
  DealStatus,
} from '@zanza/database';
import { PaymentsService } from '../payments';

export interface OpenDisputeDto {
  dealId: string;
  openerUserId: string;
  category: DisputeCategory;
  reasonText: string;
}

export interface ResolveDisputeDto {
  disputeId: string;
  moderatorUserId: string;
  decision: DisputeDecision;
  decisionText: string;
  payoutPercent?: { scout: number; skilled: number };
}

export interface AddEvidenceDto {
  disputeId: string;
  userId: string;
  fileRef: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  description?: string;
}

@Injectable()
export class DisputesService {
  private readonly logger = new Logger(DisputesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly paymentsService: PaymentsService,
  ) {}

  /**
   * Open a dispute for a deal
   */
  async openDispute(dto: OpenDisputeDto): Promise<Dispute> {
    const deal = await this.prisma.deal.findUnique({
      where: { id: dto.dealId },
      include: { dispute: true },
    });

    if (!deal) {
      throw new NotFoundException('Deal not found');
    }

    // Verify user is part of the deal
    const isParticipant =
      deal.scoutUserId === dto.openerUserId ||
      deal.skilledUserId === dto.openerUserId;

    if (!isParticipant) {
      throw new ForbiddenException('You are not a participant in this deal');
    }

    // Check if dispute already exists
    if (deal.dispute) {
      throw new BadRequestException('Dispute already exists for this deal');
    }

    // Verify deal is in a disputable state
    const disputableStatuses: DealStatus[] = [
      DealStatus.ESCROWED,
      DealStatus.OUTCOME_PENDING,
      DealStatus.OUTCOME_CONFIRMED,
    ];

    if (!disputableStatuses.includes(deal.status)) {
      throw new BadRequestException(
        'Deal cannot be disputed in its current state',
      );
    }

    // Create dispute
    const dispute = await this.prisma.dispute.create({
      data: {
        dealId: dto.dealId,
        openerUserId: dto.openerUserId,
        category: dto.category,
        reasonText: dto.reasonText,
        status: DisputeStatus.OPEN,
      },
    });

    // Update deal status
    await this.prisma.deal.update({
      where: { id: dto.dealId },
      data: { status: DealStatus.DISPUTED },
    });

    // Record state transition
    await this.prisma.dealStateHistory.create({
      data: {
        dealId: dto.dealId,
        fromState: deal.status,
        toState: DealStatus.DISPUTED,
        transitionedBy: dto.openerUserId,
        reason: `Dispute opened: ${dto.category}`,
      },
    });

    this.logger.log(`Dispute ${dispute.id} opened for deal ${dto.dealId}`);
    return dispute;
  }

  /**
   * Get dispute by ID
   */
  async findById(disputeId: string): Promise<Dispute | null> {
    return this.prisma.dispute.findUnique({
      where: { id: disputeId },
      include: {
        deal: true,
        opener: { select: { id: true, email: true } },
        assignedModerator: { select: { id: true, email: true } },
        evidence: true,
      },
    });
  }

  /**
   * Get disputes for moderation
   */
  async findForModeration(status?: DisputeStatus): Promise<Dispute[]> {
    return this.prisma.dispute.findMany({
      where: status ? { status } : undefined,
      include: {
        deal: true,
        opener: { select: { id: true, email: true } },
        assignedModerator: { select: { id: true, email: true } },
      },
      orderBy: { openedAt: 'asc' },
    });
  }

  /**
   * Assign a moderator to a dispute
   */
  async assignModerator(
    disputeId: string,
    moderatorUserId: string,
  ): Promise<Dispute> {
    const dispute = await this.prisma.dispute.findUnique({
      where: { id: disputeId },
    });

    if (!dispute) {
      throw new NotFoundException('Dispute not found');
    }

    if (dispute.status !== DisputeStatus.OPEN) {
      throw new BadRequestException('Dispute is not in OPEN status');
    }

    return this.prisma.dispute.update({
      where: { id: disputeId },
      data: {
        assignedModeratorId: moderatorUserId,
        status: DisputeStatus.ASSIGNED,
      },
    });
  }

  /**
   * Start investigation
   */
  async startInvestigation(disputeId: string): Promise<Dispute> {
    const dispute = await this.prisma.dispute.findUnique({
      where: { id: disputeId },
    });

    if (!dispute) {
      throw new NotFoundException('Dispute not found');
    }

    if (dispute.status !== DisputeStatus.ASSIGNED) {
      throw new BadRequestException('Dispute must be ASSIGNED to investigate');
    }

    return this.prisma.dispute.update({
      where: { id: disputeId },
      data: { status: DisputeStatus.INVESTIGATING },
    });
  }

  /**
   * Add evidence to a dispute
   */
  async addEvidence(dto: AddEvidenceDto): Promise<DisputeEvidence> {
    const dispute = await this.prisma.dispute.findUnique({
      where: { id: dto.disputeId },
      include: { deal: true },
    });

    if (!dispute) {
      throw new NotFoundException('Dispute not found');
    }

    // Verify user can add evidence (participant or moderator)
    const deal = dispute.deal;
    const isParticipant =
      deal.scoutUserId === dto.userId || deal.skilledUserId === dto.userId;
    const isModerator = dispute.assignedModeratorId === dto.userId;

    if (!isParticipant && !isModerator) {
      throw new ForbiddenException('You cannot add evidence to this dispute');
    }

    // Check if dispute is still open for evidence
    const openStatuses: DisputeStatus[] = [
      DisputeStatus.OPEN,
      DisputeStatus.ASSIGNED,
      DisputeStatus.INVESTIGATING,
    ];

    if (!openStatuses.includes(dispute.status)) {
      throw new BadRequestException('Dispute is no longer accepting evidence');
    }

    return this.prisma.disputeEvidence.create({
      data: {
        disputeId: dto.disputeId,
        uploadedByUserId: dto.userId,
        fileRef: dto.fileRef,
        fileName: dto.fileName,
        mimeType: dto.mimeType,
        fileSizeBytes: dto.fileSizeBytes,
        description: dto.description,
      },
    });
  }

  /**
   * Resolve a dispute
   */
  async resolveDispute(dto: ResolveDisputeDto): Promise<Dispute> {
    const dispute = await this.prisma.dispute.findUnique({
      where: { id: dto.disputeId },
      include: { deal: true },
    });

    if (!dispute) {
      throw new NotFoundException('Dispute not found');
    }

    // Verify moderator is assigned
    if (dispute.assignedModeratorId !== dto.moderatorUserId) {
      throw new ForbiddenException('You are not assigned to this dispute');
    }

    const resolvableStatuses: DisputeStatus[] = [
      DisputeStatus.ASSIGNED,
      DisputeStatus.INVESTIGATING,
    ];

    if (!resolvableStatuses.includes(dispute.status)) {
      throw new BadRequestException('Dispute cannot be resolved in current state');
    }

    // Calculate payout distribution if partial decision
    const payoutJson =
      dto.decision === DisputeDecision.PARTIAL && dto.payoutPercent
        ? {
            scoutPercent: dto.payoutPercent.scout,
            skilledPercent: dto.payoutPercent.skilled,
          }
        : undefined;

    // Update dispute - only include payoutJson if defined
    const updateData: {
      status: DisputeStatus;
      decision: DisputeDecision;
      decisionText: string;
      resolvedAt: Date;
      decisionPayoutJson?: { scoutPercent: number; skilledPercent: number };
    } = {
      status: DisputeStatus.RESOLVED,
      decision: dto.decision,
      decisionText: dto.decisionText,
      resolvedAt: new Date(),
    };

    if (payoutJson) {
      updateData.decisionPayoutJson = payoutJson;
    }

    const resolvedDispute = await this.prisma.dispute.update({
      where: { id: dto.disputeId },
      data: updateData,
    });

    // Process the resolution (refund or release based on decision)
    await this.processResolution(dispute.deal, dto.decision, payoutJson);

    this.logger.log(
      `Dispute ${dto.disputeId} resolved with decision: ${dto.decision}`,
    );
    return resolvedDispute;
  }

  /**
   * Process the financial resolution of a dispute
   */
  private async processResolution(
    deal: {
      id: string;
      scoutUserId: string;
      skilledUserId: string;
    },
    decision: DisputeDecision,
    payoutJson?: Record<string, unknown>,
  ): Promise<void> {
    switch (decision) {
      case DisputeDecision.FAVOR_SCOUT:
        // Full refund to scout
        await this.paymentsService.refundEscrow({
          dealId: deal.id,
          reason: 'Dispute resolved in favor of scout',
        });
        break;

      case DisputeDecision.FAVOR_SKILLED:
        // Full release to skilled
        await this.paymentsService.releaseEscrow({
          dealId: deal.id,
          toUserId: deal.skilledUserId,
        });
        break;

      case DisputeDecision.PARTIAL:
        // Partial distribution - would require more complex logic
        // For now, log and handle manually
        this.logger.warn(
          `Partial resolution for deal ${deal.id} requires manual processing`,
        );
        break;

      case DisputeDecision.NO_ACTION:
        // No financial action - leave escrow as is
        this.logger.log(`No action taken for deal ${deal.id}`);
        break;
    }
  }

  /**
   * Escalate a dispute
   */
  async escalateDispute(disputeId: string, reason: string): Promise<Dispute> {
    const dispute = await this.prisma.dispute.findUnique({
      where: { id: disputeId },
    });

    if (!dispute) {
      throw new NotFoundException('Dispute not found');
    }

    return this.prisma.dispute.update({
      where: { id: disputeId },
      data: {
        status: DisputeStatus.ESCALATED,
        decisionText: `ESCALATED: ${reason}`,
      },
    });
  }

  /**
   * Get disputes opened by a user
   */
  async findByUser(userId: string): Promise<Dispute[]> {
    return this.prisma.dispute.findMany({
      where: { openerUserId: userId },
      include: { deal: true },
      orderBy: { openedAt: 'desc' },
    });
  }

  /**
   * Get disputes assigned to a moderator
   */
  async findByModerator(moderatorUserId: string): Promise<Dispute[]> {
    return this.prisma.dispute.findMany({
      where: { assignedModeratorId: moderatorUserId },
      include: { deal: true, evidence: true },
      orderBy: { openedAt: 'asc' },
    });
  }
}
