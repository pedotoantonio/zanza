import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { prisma } from '@zanza/database';
import { updateProfileSchema, ERROR_CODES } from '@zanza/shared';
import type { UpdateProfileDto, UpdateIbanDto, UserProfileResponse, PublicProfileResponse, UserReputationResponse } from './dto/users.dto';

// Response types for service methods - exported for controllers
export interface IbanUpdateResponse {
  id: string;
  iban: string | null;
  updatedAt: Date;
}

export interface ReviewsResponse {
  data: Array<{
    id: string;
    dealId: string;
    authorUserId: string;
    targetUserId: string;
    rating: number;
    text: string | null;
    hidden: boolean;
    createdAt: Date;
    moderatedAt: Date | null;
    author: { id: string; kycLevel: string };
    deal: { id: string; listing: { verticalCode: string } };
  }>;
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
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  async getProfile(userId: string): Promise<UserProfileResponse> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        phone: true,
        kycLevel: true,
        fiscalCode: true,
        iban: true,
        locale: true,
        status: true,
        emailVerifiedAt: true,
        createdAt: true,
        updatedAt: true,
        roles: {
          select: {
            verticalCode: true,
            role: true,
            enabledAt: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException({
        code: ERROR_CODES.USER_NOT_FOUND,
        message: 'User not found',
      });
    }

    return user;
  }

  async getPublicProfile(userId: string): Promise<PublicProfileResponse> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        locale: true,
        kycLevel: true,
        status: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException({
        code: ERROR_CODES.USER_NOT_FOUND,
        message: 'User not found',
      });
    }

    // Get reputation score
    const reputation = await prisma.reputationScore.findFirst({
      where: { userId },
      orderBy: { computedAt: 'desc' },
      select: { score: true },
    });

    // Get badges
    const badges = await prisma.badge.findMany({
      where: { userId },
      select: { badgeCode: true },
    });

    return {
      ...user,
      reputationScore: reputation?.score,
      badges: badges.map((b) => b.badgeCode),
    };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<UserProfileResponse> {
    // Validate input
    const validated = updateProfileSchema.parse(dto);

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(validated.phone !== undefined && { phone: validated.phone }),
        ...(validated.locale !== undefined && { locale: validated.locale }),
      },
      select: {
        id: true,
        email: true,
        phone: true,
        kycLevel: true,
        fiscalCode: true,
        iban: true,
        locale: true,
        status: true,
        emailVerifiedAt: true,
        createdAt: true,
        updatedAt: true,
        roles: {
          select: {
            verticalCode: true,
            role: true,
            enabledAt: true,
          },
        },
      },
    });

    this.logger.log(`User profile updated: ${userId}`);
    return user;
  }

  async updateIban(userId: string, dto: UpdateIbanDto): Promise<IbanUpdateResponse> {
    // Validate IBAN format (basic validation)
    const ibanRegex = /^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/;
    if (!ibanRegex.test(dto.iban.replace(/\s/g, ''))) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Invalid IBAN format',
      });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { iban: dto.iban.replace(/\s/g, '') },
      select: {
        id: true,
        iban: true,
        updatedAt: true,
      },
    });

    this.logger.log(`User IBAN updated: ${userId}`);
    return user;
  }

  async getReputation(userId: string): Promise<UserReputationResponse[]> {
    const reputation = await prisma.reputationScore.findMany({
      where: { userId },
      orderBy: { computedAt: 'desc' },
    });

    if (reputation.length === 0) {
      return [];
    }

    return reputation;
  }

  async getReviews(userId: string, page = 1, limit = 20): Promise<ReviewsResponse> {
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: {
          targetUserId: userId,
          hidden: false,
        },
        include: {
          author: {
            select: {
              id: true,
              kycLevel: true,
            },
          },
          deal: {
            select: {
              id: true,
              listing: {
                select: {
                  verticalCode: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.review.count({
        where: {
          targetUserId: userId,
          hidden: false,
        },
      }),
    ]);

    return {
      data: reviews,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPreviousPage: page > 1,
      },
    };
  }
}
