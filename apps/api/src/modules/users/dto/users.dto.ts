import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: '+393331234567' })
  phone?: string;

  @ApiPropertyOptional({ enum: ['it', 'en'] })
  locale?: string;
}

export class UpdateIbanDto {
  @ApiProperty({ example: 'IT60X0542811101000000123456' })
  iban: string;
}

export class UserProfileResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiPropertyOptional({ nullable: true })
  phone?: string | null;

  @ApiProperty({ enum: ['NONE', 'BASIC', 'VERIFIED', 'ENHANCED'] })
  kycLevel: string;

  @ApiPropertyOptional({ nullable: true })
  fiscalCode?: string | null;

  @ApiPropertyOptional({ nullable: true })
  iban?: string | null;

  @ApiProperty()
  locale: string;

  @ApiProperty({ enum: ['ACTIVE', 'SUSPENDED', 'DELETED'] })
  status: string;

  @ApiPropertyOptional({ nullable: true })
  emailVerifiedAt?: Date | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty({ type: [Object] })
  roles: { verticalCode: string; role: string; enabledAt: Date }[];
}

export class PublicProfileResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  locale: string;

  @ApiProperty({ enum: ['NONE', 'BASIC', 'VERIFIED', 'ENHANCED'] })
  kycLevel: string;

  @ApiProperty({ enum: ['ACTIVE', 'SUSPENDED', 'DELETED'] })
  status: string;

  @ApiProperty()
  createdAt: Date;

  @ApiPropertyOptional()
  reputationScore?: number;

  @ApiPropertyOptional({ type: [String] })
  badges?: string[];
}

export class UserReputationResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  verticalCode: string;

  @ApiProperty({ description: '0-100 score' })
  score: number;

  @ApiProperty()
  transactionsCount: number;

  @ApiProperty({ description: 'Success rate as percentage' })
  successRate: unknown; // Decimal from Prisma

  @ApiPropertyOptional({ description: 'Average rating 1-5', nullable: true })
  avgRating?: unknown | null; // Decimal from Prisma

  @ApiProperty()
  computedAt: Date;
}
