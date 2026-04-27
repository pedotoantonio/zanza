import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { prisma, NotificationType, Prisma } from '@zanza/database';

// Use Record type for Prisma query results with relations
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DealQueryResult = Record<string, any>;
import { NotificationsService } from '../notifications';
import { PaymentsService } from '../payments/payments.service';
import {
  DEAL_TRANSITIONS,
  PLATFORM_FEE_PERCENT,
  ERROR_CODES,
  manifestInterestSchema,
  proposeTermsSchema,
  submitOutcomeSchema,
  confirmOutcomeSchema,
} from '@zanza/shared';
import type { DealStatus, PaginationParams } from '@zanza/shared';
import { getPaginationOptions, getPrismaSkipTake, createPaginatedResponse } from '@/common/utils';
import type {
  ManifestInterestDto,
  ProposeTermsDto,
  AcceptTermsDto,
  RejectDealDto,
  SubmitOutcomeDto,
  ConfirmOutcomeDto,
  DealResponse,
} from './dto/deals.dto';

// Paginated response type for deals - exported for controllers
export interface PaginatedDealsResponse {
  data: DealResponse[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

// Deal from Prisma - simplified type without strict Decimal
interface PrismaDeal {
  id: string;
  listingId: string;
  scoutUserId: string;
  skilledUserId: string;
  status: DealStatus;
  agreedAmount: unknown;
  feeAmount: unknown;
  currency: string;
  escrowRef: string | null;
  outcomeDescription: string | null;
  outcomeVerifiedAt: Date | null;
  completedAt: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class DealsService {
  private readonly logger = new Logger(DealsService.name);

  constructor(
    private configService: ConfigService,
    private notificationsService: NotificationsService,
    private paymentsService: PaymentsService,
  ) {}

  /**
   * Scout manifests interest in a listing
   */
  async manifestInterest(scoutUserId: string, dto: ManifestInterestDto): Promise<DealResponse> {
    const validated = manifestInterestSchema.parse(dto);

    // Get listing
    const listing = await prisma.listing.findUnique({
      where: { id: validated.listingId },
    });

    if (!listing) {
      throw new NotFoundException({
        code: ERROR_CODES.LISTING_NOT_FOUND,
        message: 'Listing not found',
      });
    }

    if (listing.status !== 'PUBLISHED') {
      throw new BadRequestException({
        code: ERROR_CODES.LISTING_NOT_PUBLISHED,
        message: 'Listing is not available',
      });
    }

    // Cannot manifest interest on own listing
    if (listing.skilledUserId === scoutUserId) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Cannot manifest interest on your own listing',
      });
    }

    // Check if user already has an active deal on this listing
    const existingDeal = await prisma.deal.findFirst({
      where: {
        listingId: validated.listingId,
        scoutUserId,
        status: {
          notIn: ['COMPLETED', 'REJECTED', 'EXPIRED', 'REFUNDED'],
        },
      },
    });

    if (existingDeal) {
      throw new ConflictException({
        code: ERROR_CODES.DEAL_ALREADY_EXISTS,
        message: 'You already have an active deal on this listing',
      });
    }

    // Create deal
    const deal = await prisma.deal.create({
      data: {
        listingId: validated.listingId,
        scoutUserId,
        skilledUserId: listing.skilledUserId,
        currency: listing.currency,
        status: 'INTEREST_MANIFESTED',
        stateHistory: {
          create: {
            toState: 'INTEREST_MANIFESTED',
            transitionedBy: scoutUserId,
          },
        },
      },
      include: this.getInclude(),
    });

    // Increment interest count on listing
    await prisma.listing.update({
      where: { id: validated.listingId },
      data: { interestCount: { increment: 1 } },
    });

    this.logger.log(`Deal created: ${deal.id} (Scout: ${scoutUserId}, Listing: ${validated.listingId})`);

    // Notify skilled user about new interest
    await this.notificationsService.notifyDealEvent(
      listing.skilledUserId,
      deal.id,
      NotificationType.DEAL_INTEREST,
      'Nuovo interesse per il tuo annuncio',
      `Un utente ha manifestato interesse per "${deal.listing?.title || 'il tuo annuncio'}"`,
    );

    return this.formatDealResponse(deal);
  }

  /**
   * Skilled user proposes terms (price)
   */
  async proposeTerms(skilledUserId: string, dto: ProposeTermsDto): Promise<DealResponse> {
    const validated = proposeTermsSchema.parse(dto);

    const deal = await this.getDealWithValidation(validated.dealId, skilledUserId, 'skilled');

    // Validate state transition
    this.validateTransition(deal.status as DealStatus, 'TERMS_PROPOSED');

    const feePercent = this.configService.get<number>('platform.feePercent') || PLATFORM_FEE_PERCENT;
    const feeAmount = Math.round((validated.proposedAmount * feePercent) / 100);

    const updated = await prisma.deal.update({
      where: { id: validated.dealId },
      data: {
        agreedAmount: validated.proposedAmount,
        feeAmount,
        status: 'TERMS_PROPOSED',
        stateHistory: {
          create: {
            fromState: deal.status as DealStatus,
            toState: 'TERMS_PROPOSED',
            transitionedBy: skilledUserId,
          },
        },
      },
      include: this.getInclude(),
    });

    this.logger.log(`Terms proposed: ${deal.id} - Amount: ${validated.proposedAmount}`);

    // Notify scout about proposed terms
    await this.notificationsService.notifyDealEvent(
      deal.scoutUserId,
      deal.id,
      NotificationType.DEAL_TERMS_PROPOSED,
      'Termini proposti',
      `Il venditore ha proposto un prezzo di ${validated.proposedAmount} ${deal.currency}`,
    );

    return this.formatDealResponse(updated);
  }

  /**
   * Scout accepts terms
   */
  async acceptTerms(scoutUserId: string, dto: AcceptTermsDto): Promise<DealResponse> {
    const deal = await this.getDealWithValidation(dto.dealId, scoutUserId, 'scout');

    this.validateTransition(deal.status as DealStatus, 'TERMS_ACCEPTED');

    const expiryHours = this.configService.get<number>('platform.dealExpiryHours') || 72;
    const expiresAt = new Date(Date.now() + expiryHours * 60 * 60 * 1000);

    const updated = await prisma.deal.update({
      where: { id: dto.dealId },
      data: {
        status: 'TERMS_ACCEPTED',
        expiresAt,
        stateHistory: {
          create: {
            fromState: deal.status as DealStatus,
            toState: 'TERMS_ACCEPTED',
            transitionedBy: scoutUserId,
          },
        },
      },
      include: this.getInclude(),
    });

    this.logger.log(`Terms accepted: ${deal.id}`);

    // Notify skilled user about accepted terms
    await this.notificationsService.notifyDealEvent(
      deal.skilledUserId,
      deal.id,
      NotificationType.DEAL_TERMS_ACCEPTED,
      'Termini accettati',
      `L'acquirente ha accettato i termini proposti`,
    );

    return this.formatDealResponse(updated);
  }

  /**
   * Either party rejects the deal
   */
  async reject(userId: string, dto: RejectDealDto): Promise<DealResponse> {
    const deal = await prisma.deal.findUnique({
      where: { id: dto.dealId },
    });

    if (!deal) {
      throw new NotFoundException({
        code: ERROR_CODES.DEAL_NOT_FOUND,
        message: 'Deal not found',
      });
    }

    // Either party can reject
    if (deal.scoutUserId !== userId && deal.skilledUserId !== userId) {
      throw new ForbiddenException({
        code: ERROR_CODES.DEAL_NOT_AUTHORIZED,
        message: 'Not authorized to reject this deal',
      });
    }

    this.validateTransition(deal.status as DealStatus, 'REJECTED');

    const updated = await prisma.deal.update({
      where: { id: dto.dealId },
      data: {
        status: 'REJECTED',
        stateHistory: {
          create: {
            fromState: deal.status as DealStatus,
            toState: 'REJECTED',
            transitionedBy: userId,
            reason: dto.reason,
          },
        },
      },
      include: this.getInclude(),
    });

    this.logger.log(`Deal rejected: ${deal.id} by ${userId}`);

    // Notify the other party about rejection
    const otherPartyId = deal.scoutUserId === userId ? deal.skilledUserId : deal.scoutUserId;
    await this.notificationsService.notifyDealEvent(
      otherPartyId,
      deal.id,
      NotificationType.DEAL_EXPIRED, // Using EXPIRED as closest match for rejection notification
      'Deal annullato',
      dto.reason ? `Il deal è stato annullato. Motivo: ${dto.reason}` : 'Il deal è stato annullato',
    );

    return this.formatDealResponse(updated);
  }

  /**
   * Scout submits outcome evidence
   */
  async submitOutcome(scoutUserId: string, dto: SubmitOutcomeDto): Promise<DealResponse> {
    const validated = submitOutcomeSchema.parse(dto);

    const deal = await this.getDealWithValidation(validated.dealId, scoutUserId, 'scout');

    this.validateTransition(deal.status as DealStatus, 'OUTCOME_PENDING');

    const updated = await prisma.deal.update({
      where: { id: validated.dealId },
      data: {
        status: 'OUTCOME_PENDING',
        outcomeDescription: validated.evidenceDescription,
        stateHistory: {
          create: {
            fromState: deal.status as DealStatus,
            toState: 'OUTCOME_PENDING',
            transitionedBy: scoutUserId,
          },
        },
      },
      include: this.getInclude(),
    });

    this.logger.log(`Outcome submitted: ${deal.id}`);

    // Notify skilled user about outcome submission
    await this.notificationsService.notifyDealEvent(
      deal.skilledUserId,
      deal.id,
      NotificationType.DEAL_OUTCOME_SUBMITTED,
      'Risultato inviato',
      `L'acquirente ha inviato la documentazione del risultato. Verifica e conferma.`,
    );

    return this.formatDealResponse(updated);
  }

  /**
   * Skilled user confirms or contests outcome
   */
  async confirmOutcome(skilledUserId: string, dto: ConfirmOutcomeDto): Promise<DealResponse> {
    const validated = confirmOutcomeSchema.parse(dto);

    const deal = await this.getDealWithValidation(validated.dealId, skilledUserId, 'skilled');

    if (validated.confirmed) {
      this.validateTransition(deal.status as DealStatus, 'OUTCOME_CONFIRMED');

      const updated = await prisma.deal.update({
        where: { id: validated.dealId },
        data: {
          status: 'OUTCOME_CONFIRMED',
          outcomeVerifiedAt: new Date(),
          stateHistory: {
            create: {
              fromState: deal.status as DealStatus,
              toState: 'OUTCOME_CONFIRMED',
              transitionedBy: skilledUserId,
            },
          },
        },
        include: this.getInclude(),
      });

      this.logger.log(`Outcome confirmed: ${deal.id}`);

      // Notify scout about confirmation
      await this.notificationsService.notifyDealEvent(
        deal.scoutUserId,
        deal.id,
        NotificationType.DEAL_OUTCOME_CONFIRMED,
        'Risultato confermato',
        `Il venditore ha confermato il risultato. Il payout verrà processato.`,
      );

      // Trigger payout - release escrow to skilled user
      try {
        await this.paymentsService.releaseEscrow({
          dealId: validated.dealId,
          toUserId: deal.skilledUserId,
        });
        this.logger.log(`Payout triggered for deal ${validated.dealId}`);
      } catch (error) {
        this.logger.error(`Failed to trigger payout for deal ${validated.dealId}`, error);
        // Don't fail the confirmation - payout can be retried
      }

      return this.formatDealResponse(updated);
    } else {
      // Contest - move to disputed
      this.validateTransition(deal.status as DealStatus, 'DISPUTED');

      const updated = await prisma.deal.update({
        where: { id: validated.dealId },
        data: {
          status: 'DISPUTED',
          stateHistory: {
            create: {
              fromState: deal.status as DealStatus,
              toState: 'DISPUTED',
              transitionedBy: skilledUserId,
              reason: validated.contestReason,
            },
          },
        },
        include: this.getInclude(),
      });

      this.logger.log(`Outcome contested, deal disputed: ${deal.id}`);

      // Notify scout about dispute
      await this.notificationsService.notifyDealEvent(
        deal.scoutUserId,
        deal.id,
        NotificationType.DEAL_DISPUTED,
        'Deal in disputa',
        validated.contestReason
          ? `Il venditore ha contestato il risultato. Motivo: ${validated.contestReason}`
          : 'Il venditore ha contestato il risultato',
      );

      return this.formatDealResponse(updated);
    }
  }

  /**
   * Get deal by ID
   */
  async findById(dealId: string, userId: string): Promise<DealResponse> {
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
      include: this.getInclude(),
    });

    if (!deal) {
      throw new NotFoundException({
        code: ERROR_CODES.DEAL_NOT_FOUND,
        message: 'Deal not found',
      });
    }

    // Only parties involved can view the deal
    if (deal.scoutUserId !== userId && deal.skilledUserId !== userId) {
      throw new ForbiddenException({
        code: ERROR_CODES.DEAL_NOT_AUTHORIZED,
        message: 'Not authorized to view this deal',
      });
    }

    return this.formatDealResponse(deal);
  }

  /**
   * Get deals for current user
   */
  async getMyDeals(userId: string, role?: 'scout' | 'skilled', status?: string, pagination?: PaginationParams): Promise<PaginatedDealsResponse> {
    const options = getPaginationOptions(pagination || {});
    const { skip, take } = getPrismaSkipTake(options);

    // Build where clause based on role filter
    let where: Prisma.DealWhereInput;

    if (role === 'scout') {
      where = { scoutUserId: userId };
    } else if (role === 'skilled') {
      where = { skilledUserId: userId };
    } else {
      where = { OR: [{ scoutUserId: userId }, { skilledUserId: userId }] };
    }

    // Add status filter if provided
    if (status) {
      where = { ...where, status: status as Prisma.EnumDealStatusFilter };
    }

    const [deals, total] = await Promise.all([
      prisma.deal.findMany({
        where,
        include: this.getInclude(),
        orderBy: { updatedAt: 'desc' },
        skip,
        take,
      }),
      prisma.deal.count({ where }),
    ]);

    return createPaginatedResponse(
      deals.map((d) => this.formatDealResponse(d)),
      total,
      options,
    );
  }

  private async getDealWithValidation(dealId: string, userId: string, expectedRole: 'scout' | 'skilled'): Promise<PrismaDeal> {
    const deal = await prisma.deal.findUnique({
      where: { id: dealId },
    });

    if (!deal) {
      throw new NotFoundException({
        code: ERROR_CODES.DEAL_NOT_FOUND,
        message: 'Deal not found',
      });
    }

    const isAuthorized =
      expectedRole === 'scout' ? deal.scoutUserId === userId : deal.skilledUserId === userId;

    if (!isAuthorized) {
      throw new ForbiddenException({
        code: ERROR_CODES.DEAL_NOT_AUTHORIZED,
        message: 'Not authorized to perform this action',
      });
    }

    return deal;
  }

  private validateTransition(currentState: DealStatus, targetState: DealStatus): void {
    const allowedTransitions = DEAL_TRANSITIONS[currentState] as readonly DealStatus[] || [];

    if (!allowedTransitions.includes(targetState)) {
      throw new BadRequestException({
        code: ERROR_CODES.DEAL_INVALID_TRANSITION,
        message: `Cannot transition from ${currentState} to ${targetState}`,
      });
    }
  }

  private getInclude() {
    return {
      listing: {
        select: {
          id: true,
          title: true,
          verticalCode: true,
          priceValue: true,
          currency: true,
        },
      },
      scoutUser: {
        select: {
          id: true,
          kycLevel: true,
        },
      },
      skilledUser: {
        select: {
          id: true,
          kycLevel: true,
        },
      },
      stateHistory: {
        orderBy: { transitionedAt: 'desc' as const },
        take: 10,
      },
    };
  }

  private formatDealResponse(deal: DealQueryResult): DealResponse {
    // Map listing with proper type conversion
    const listing = deal.listing ? {
      id: deal.listing.id,
      title: deal.listing.title,
      verticalCode: deal.listing.verticalCode,
      priceValue: deal.listing.priceValue ? Number(deal.listing.priceValue) : undefined,
      currency: deal.listing.currency,
    } : undefined;

    // Map state history with null to undefined conversion
    const stateHistory = deal.stateHistory?.map((h: Record<string, unknown>) => ({
      id: h.id as string,
      fromState: (h.fromState as string) ?? undefined,
      toState: h.toState as string,
      transitionedAt: h.transitionedAt as Date,
      transitionedBy: (h.transitionedBy as string) ?? undefined,
      reason: (h.reason as string) ?? undefined,
    }));

    return {
      id: deal.id,
      listingId: deal.listingId,
      scoutUserId: deal.scoutUserId,
      skilledUserId: deal.skilledUserId,
      agreedAmount: deal.agreedAmount ? Number(deal.agreedAmount) : undefined,
      feeAmount: deal.feeAmount ? Number(deal.feeAmount) : undefined,
      currency: deal.currency,
      status: deal.status,
      escrowRef: deal.escrowRef ?? undefined,
      outcomeDescription: deal.outcomeDescription ?? undefined,
      outcomeVerifiedAt: deal.outcomeVerifiedAt ?? undefined,
      completedAt: deal.completedAt ?? undefined,
      expiresAt: deal.expiresAt ?? undefined,
      createdAt: deal.createdAt,
      updatedAt: deal.updatedAt,
      listing,
      scoutUser: deal.scoutUser,
      skilledUser: deal.skilledUser,
      stateHistory,
    };
  }
}
