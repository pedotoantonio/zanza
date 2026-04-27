import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { prisma, Prisma } from '@zanza/database';

// Use Record type for Prisma query results with relations
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ListingQueryResult = Record<string, any>;
import {
  createListingSchema,
  updateListingSchema,
  searchListingsSchema,
  PII_PATTERNS,
  PII_REPLACEMENT,
  ERROR_CODES,
} from '@zanza/shared';
import type { PaginationParams } from '@zanza/shared';
import { getPaginationOptions, getPrismaSkipTake, createPaginatedResponse } from '@/common/utils';
import type { CreateListingDto, UpdateListingDto, SearchListingsDto, RealEstateDetailsDto, ListingResponse } from './dto/listings.dto';

// Paginated response type - exported for controllers
export interface PaginatedListingsResponse {
  data: ListingResponse[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

@Injectable()
export class ListingsService {
  private readonly logger = new Logger(ListingsService.name);

  constructor(private configService: ConfigService) {}

  async create(userId: string, dto: CreateListingDto, realEstateDetails?: RealEstateDetailsDto): Promise<ListingResponse> {
    // Validate input
    const validated = createListingSchema.parse(dto);

    // Check for PII in public fields
    this.checkForPii(validated.title);
    if (dto.description) {
      this.checkForPii(dto.description);
    }

    // Verify vertical exists and is active
    const vertical = await prisma.vertical.findUnique({
      where: { code: validated.verticalCode },
    });

    if (!vertical || vertical.status !== 'ACTIVE') {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Invalid or inactive vertical',
      });
    }

    // Create listing with real estate details if provided
    const listing = await prisma.listing.create({
      data: {
        verticalCode: validated.verticalCode,
        skilledUserId: userId,
        title: validated.title,
        description: dto.description,
        publicMetadata: validated.publicMetadata as any,
        priceMode: validated.priceMode,
        priceValue: validated.priceValue,
        currency: 'EUR',
        status: 'DRAFT',
        expiresAt: validated.expiresAt ? new Date(validated.expiresAt) : undefined,
        ...(realEstateDetails && validated.verticalCode === 'REAL_ESTATE'
          ? {
              realEstateDetails: {
                create: {
                  areaMacro: realEstateDetails.areaMacro,
                  areaDetail: realEstateDetails.areaDetail,
                  areaSqm: realEstateDetails.areaSqm,
                  rooms: realEstateDetails.rooms,
                  bathrooms: realEstateDetails.bathrooms,
                  floor: realEstateDetails.floor,
                  totalFloors: realEstateDetails.totalFloors,
                  yearBuilt: realEstateDetails.yearBuilt,
                  energyClass: realEstateDetails.energyClass as any,
                  propertyType: realEstateDetails.propertyType as any,
                  condition: realEstateDetails.condition as any,
                  hasGarage: realEstateDetails.hasGarage ?? false,
                  hasGarden: realEstateDetails.hasGarden ?? false,
                  hasTerrace: realEstateDetails.hasTerrace ?? false,
                  hasElevator: realEstateDetails.hasElevator ?? false,
                  heating: realEstateDetails.heating,
                  exposure: realEstateDetails.exposure,
                  latitude: realEstateDetails.latitude,
                  longitude: realEstateDetails.longitude,
                },
              },
            }
          : {}),
      },
      include: {
        realEstateDetails: true,
      },
    });

    this.logger.log(`Listing created: ${listing.id} by user ${userId}`);
    return this.formatListingResponse(listing);
  }

  async findById(id: string, incrementView = false): Promise<ListingResponse> {
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: {
        realEstateDetails: true,
        vault: {
          select: { id: true },
        },
        skilledUser: {
          select: {
            id: true,
            kycLevel: true,
            locale: true,
            status: true,
            createdAt: true,
          },
        },
      },
    });

    if (!listing) {
      throw new NotFoundException({
        code: ERROR_CODES.LISTING_NOT_FOUND,
        message: 'Listing not found',
      });
    }

    // Increment view count if requested
    if (incrementView && listing.status === 'PUBLISHED') {
      await prisma.listing.update({
        where: { id },
        data: { viewCount: { increment: 1 } },
      });
    }

    return this.formatListingResponse(listing);
  }

  async update(id: string, userId: string, dto: UpdateListingDto): Promise<ListingResponse> {
    // Find listing and verify ownership
    const listing = await prisma.listing.findUnique({
      where: { id },
    });

    if (!listing) {
      throw new NotFoundException({
        code: ERROR_CODES.LISTING_NOT_FOUND,
        message: 'Listing not found',
      });
    }

    if (listing.skilledUserId !== userId) {
      throw new ForbiddenException({
        code: ERROR_CODES.DEAL_NOT_AUTHORIZED,
        message: 'Not authorized to update this listing',
      });
    }

    // Only allow updates on DRAFT status
    if (listing.status !== 'DRAFT') {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Can only update listings in DRAFT status',
      });
    }

    // Check for PII
    if (dto.title) this.checkForPii(dto.title);
    if (dto.description) this.checkForPii(dto.description);

    const updated = await prisma.listing.update({
      where: { id },
      data: {
        ...(dto.title && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.publicMetadata && { publicMetadata: dto.publicMetadata as any }),
        ...(dto.priceMode && { priceMode: dto.priceMode as any }),
        ...(dto.priceValue !== undefined && { priceValue: dto.priceValue }),
      },
      include: {
        realEstateDetails: true,
      },
    });

    this.logger.log(`Listing updated: ${id}`);
    return this.formatListingResponse(updated);
  }

  async publish(id: string, userId: string): Promise<ListingResponse> {
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: { vault: true },
    });

    if (!listing) {
      throw new NotFoundException({
        code: ERROR_CODES.LISTING_NOT_FOUND,
        message: 'Listing not found',
      });
    }

    if (listing.skilledUserId !== userId) {
      throw new ForbiddenException({
        code: ERROR_CODES.DEAL_NOT_AUTHORIZED,
        message: 'Not authorized to publish this listing',
      });
    }

    if (listing.status !== 'DRAFT') {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Can only publish listings in DRAFT status',
      });
    }

    // Verify vault exists
    if (!listing.vault) {
      throw new BadRequestException({
        code: ERROR_CODES.VAULT_NOT_FOUND,
        message: 'Listing must have a vault before publishing',
      });
    }

    const expiryDays = this.configService.get<number>('platform.listingExpiryDays') || 90;
    const expiresAt = listing.expiresAt || new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000);

    const updated = await prisma.listing.update({
      where: { id },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date(),
        expiresAt,
      },
      include: {
        realEstateDetails: true,
      },
    });

    this.logger.log(`Listing published: ${id}`);
    return this.formatListingResponse(updated);
  }

  async search(dto: SearchListingsDto): Promise<PaginatedListingsResponse> {
    // Validate and parse search params
    const validated = searchListingsSchema.parse(dto);
    const options = getPaginationOptions(validated as PaginationParams);
    const { skip, take } = getPrismaSkipTake(options);

    // Build where clause with proper typing
    const where: Prisma.ListingWhereInput = {
      status: 'PUBLISHED',
      ...(validated.verticalCode && { verticalCode: validated.verticalCode }),
      ...((validated.priceMin !== undefined || validated.priceMax !== undefined) && {
        priceValue: {
          ...(validated.priceMin !== undefined && { gte: validated.priceMin }),
          ...(validated.priceMax !== undefined && { lte: validated.priceMax }),
        },
      }),
      ...(validated.q && { title: { contains: validated.q, mode: 'insensitive' as const } }),
    };

    // Real estate specific filters
    if (validated.verticalCode === 'REAL_ESTATE') {
      const hasRealEstateFilters = validated.areaMacro || validated.areaSqmMin !== undefined ||
        validated.areaSqmMax !== undefined || validated.roomsMin !== undefined ||
        validated.roomsMax !== undefined || validated.propertyType;

      if (hasRealEstateFilters) {
        const realEstateWhere: Prisma.RealEstateListingWhereInput = {};

        if (validated.areaMacro) {
          realEstateWhere.areaMacro = { contains: validated.areaMacro, mode: 'insensitive' };
        }
        if (validated.areaSqmMin !== undefined || validated.areaSqmMax !== undefined) {
          realEstateWhere.areaSqm = {
            ...(validated.areaSqmMin !== undefined && { gte: validated.areaSqmMin }),
            ...(validated.areaSqmMax !== undefined && { lte: validated.areaSqmMax }),
          };
        }
        if (validated.roomsMin !== undefined || validated.roomsMax !== undefined) {
          realEstateWhere.rooms = {
            ...(validated.roomsMin !== undefined && { gte: validated.roomsMin }),
            ...(validated.roomsMax !== undefined && { lte: validated.roomsMax }),
          };
        }
        if (validated.propertyType) {
          realEstateWhere.propertyType = validated.propertyType;
        }

        where.realEstateDetails = realEstateWhere;
      }
    }

    // Execute query
    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        include: {
          realEstateDetails: true,
          vault: { select: { id: true } },
        },
        orderBy: options.sortBy
          ? { [options.sortBy]: options.sortOrder }
          : { publishedAt: 'desc' },
        skip,
        take,
      }),
      prisma.listing.count({ where }),
    ]);

    return createPaginatedResponse(
      listings.map((l) => this.formatListingResponse(l)),
      total,
      options,
    );
  }

  async getMyListings(userId: string, status?: string, pagination?: PaginationParams): Promise<PaginatedListingsResponse> {
    const options = getPaginationOptions(pagination || {});
    const { skip, take } = getPrismaSkipTake(options);

    const where: Prisma.ListingWhereInput = {
      skilledUserId: userId,
      ...(status && { status: status as Prisma.EnumListingStatusFilter }),
    };

    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        include: {
          realEstateDetails: true,
          vault: { select: { id: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.listing.count({ where }),
    ]);

    return createPaginatedResponse(
      listings.map((l) => this.formatListingResponse(l)),
      total,
      options,
    );
  }

  private checkForPii(text: string) {
    for (const [key, pattern] of Object.entries(PII_PATTERNS)) {
      if (pattern.test(text)) {
        throw new BadRequestException({
          code: ERROR_CODES.LISTING_PII_DETECTED,
          message: `Personal information detected in listing (${key}). Please remove it before publishing.`,
        });
      }
    }
  }

  private formatListingResponse(listing: ListingQueryResult): ListingResponse {
    return {
      id: listing.id,
      verticalCode: listing.verticalCode,
      skilledUserId: listing.skilledUserId,
      title: listing.title,
      description: listing.description ?? undefined,
      publicMetadata: listing.publicMetadata ?? {},
      priceMode: listing.priceMode,
      priceValue: Number(listing.priceValue),
      currency: listing.currency,
      status: listing.status,
      viewCount: listing.viewCount,
      interestCount: listing.interestCount,
      expiresAt: listing.expiresAt ?? undefined,
      publishedAt: listing.publishedAt ?? undefined,
      createdAt: listing.createdAt,
      updatedAt: listing.updatedAt,
      realEstateDetails: listing.realEstateDetails ?? undefined,
      hasVault: !!listing.vault,
    };
  }
}
