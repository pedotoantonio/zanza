import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// Nested response types for DealResponse
export class DealListingInfo {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  verticalCode: string;

  @ApiPropertyOptional()
  priceValue?: number;

  @ApiProperty()
  currency: string;
}

export class DealUserInfo {
  @ApiProperty()
  id: string;

  @ApiProperty()
  kycLevel: string;
}

export class DealStateHistoryItem {
  @ApiProperty()
  id: string;

  @ApiPropertyOptional()
  fromState?: string;

  @ApiProperty()
  toState: string;

  @ApiProperty()
  transitionedAt: Date;

  @ApiPropertyOptional()
  transitionedBy?: string;

  @ApiPropertyOptional()
  reason?: string;
}

export class ManifestInterestDto {
  @ApiProperty({ description: 'Listing ID to manifest interest in' })
  listingId: string;

  @ApiPropertyOptional({ maxLength: 1000, description: 'Optional message to the skilled user' })
  message?: string;
}

export class ProposeTermsDto {
  @ApiProperty({ description: 'Deal ID' })
  dealId: string;

  @ApiProperty({ minimum: 0, description: 'Proposed amount for the deal' })
  proposedAmount: number;

  @ApiPropertyOptional({ maxLength: 1000 })
  message?: string;
}

export class AcceptTermsDto {
  @ApiProperty({ description: 'Deal ID' })
  dealId: string;
}

export class RejectDealDto {
  @ApiProperty({ description: 'Deal ID' })
  dealId: string;

  @ApiProperty({ minLength: 10, maxLength: 500, description: 'Reason for rejection' })
  reason: string;
}

export class SubmitOutcomeDto {
  @ApiProperty({ description: 'Deal ID' })
  dealId: string;

  @ApiProperty({ minLength: 10, maxLength: 2000, description: 'Evidence description' })
  evidenceDescription: string;
}

export class ConfirmOutcomeDto {
  @ApiProperty({ description: 'Deal ID' })
  dealId: string;

  @ApiProperty({ description: 'Whether to confirm the outcome' })
  confirmed: boolean;

  @ApiPropertyOptional({ maxLength: 1000, description: 'Reason if not confirmed' })
  contestReason?: string;
}

export class DealResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  listingId: string;

  @ApiProperty()
  scoutUserId: string;

  @ApiProperty()
  skilledUserId: string;

  @ApiPropertyOptional()
  agreedAmount?: number;

  @ApiPropertyOptional()
  feeAmount?: number;

  @ApiProperty()
  currency: string;

  @ApiProperty({
    enum: [
      'INTEREST_MANIFESTED',
      'TERMS_PROPOSED',
      'TERMS_ACCEPTED',
      'CONTRACT_PENDING',
      'CONTRACT_SIGNED',
      'ESCROWED',
      'OUTCOME_PENDING',
      'OUTCOME_CONFIRMED',
      'COMPLETED',
      'DISPUTED',
      'REFUNDED',
      'REJECTED',
      'EXPIRED',
    ],
  })
  status: string;

  @ApiPropertyOptional()
  escrowRef?: string;

  @ApiPropertyOptional()
  outcomeDescription?: string;

  @ApiPropertyOptional()
  outcomeVerifiedAt?: Date;

  @ApiPropertyOptional()
  completedAt?: Date;

  @ApiPropertyOptional()
  expiresAt?: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiPropertyOptional({ type: () => DealListingInfo })
  listing?: DealListingInfo;

  @ApiPropertyOptional({ type: () => DealUserInfo })
  scoutUser?: DealUserInfo;

  @ApiPropertyOptional({ type: () => DealUserInfo })
  skilledUser?: DealUserInfo;

  @ApiPropertyOptional({ type: () => [DealStateHistoryItem] })
  stateHistory?: DealStateHistoryItem[];
}

export class DealStateHistoryResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  dealId: string;

  @ApiPropertyOptional()
  fromState?: string;

  @ApiProperty()
  toState: string;

  @ApiProperty()
  transitionedAt: Date;

  @ApiPropertyOptional()
  transitionedBy?: string;

  @ApiPropertyOptional()
  reason?: string;
}
