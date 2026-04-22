// @zanza/shared - Types
// Domain types and interfaces

// User types
export type UserRole = 'VISITOR' | 'SKILLED' | 'SCOUT' | 'SCOUT_PRO' | 'MODERATOR' | 'ADMIN';

export type KycLevel = 'NONE' | 'BASIC' | 'VERIFIED' | 'ENHANCED';

export interface User {
  id: string;
  email: string;
  phone?: string;
  kycLevel: KycLevel;
  status: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  createdAt: Date;
  updatedAt: Date;
}

// Listing types
export type ListingStatus = 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'SUSPENDED' | 'EXPIRED' | 'SOLD';

export type PriceMode = 'FIXED' | 'NEGOTIABLE' | 'AUCTION';

export interface Listing {
  id: string;
  verticalCode: string;
  skilledUserId: string;
  title: string;
  publicMetadata: Record<string, unknown>;
  vaultId?: string;
  priceMode: PriceMode;
  priceValue: number;
  status: ListingStatus;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Deal types
export type DealStatus =
  | 'INTEREST_MANIFESTED'
  | 'TERMS_PROPOSED'
  | 'TERMS_ACCEPTED'
  | 'CONTRACT_PENDING'
  | 'CONTRACT_SIGNED'
  | 'ESCROWED'
  | 'OUTCOME_PENDING'
  | 'OUTCOME_CONFIRMED'
  | 'COMPLETED'
  | 'DISPUTED'
  | 'REFUNDED'
  | 'REJECTED'
  | 'EXPIRED';

export interface Deal {
  id: string;
  listingId: string;
  scoutUserId: string;
  skilledUserId: string;
  agreedAmount: number;
  feeAmount: number;
  status: DealStatus;
  contractId?: string;
  escrowRef?: string;
  outcomeVerifiedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Vertical types
export type VerticalCode = 'REAL_ESTATE' | 'VEHICLES' | 'RECRUITING' | 'CONTACTS' | 'COLLECTIBLES';

export type VerticalStatus = 'DRAFT' | 'ACTIVE' | 'DEPRECATED';

export interface Vertical {
  code: VerticalCode;
  name: string;
  description: string;
  status: VerticalStatus;
  launchedAt?: Date;
}

// Dispute types
export type DisputeStatus = 'OPEN' | 'ASSIGNED' | 'INVESTIGATING' | 'RESOLVED' | 'ESCALATED';

export type DisputeDecision = 'FAVOR_SCOUT' | 'FAVOR_SKILLED' | 'PARTIAL' | 'NO_ACTION';

export interface Dispute {
  id: string;
  dealId: string;
  openerUserId: string;
  category: string;
  reasonText: string;
  status: DisputeStatus;
  assignedModeratorId?: string;
  decisionText?: string;
  decision?: DisputeDecision;
  openedAt: Date;
  resolvedAt?: Date;
}

// Pagination types
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}
