// @zanza/shared - Types
// Domain types and interfaces aligned with Prisma schema

// ===========================================
// USER TYPES
// ===========================================

export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'DELETED';

export type KycLevel = 'NONE' | 'BASIC' | 'VERIFIED' | 'ENHANCED';

export type RoleType = 'SKILLED' | 'SCOUT' | 'SCOUT_PRO' | 'MODERATOR' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  phone?: string | null;
  kycLevel: KycLevel;
  kycProviderRef?: string | null;
  fiscalCode?: string | null;
  iban?: string | null;
  locale: string;
  status: UserStatus;
  emailVerifiedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

export interface UserRole {
  id: string;
  userId: string;
  verticalCode: string;
  role: RoleType;
  enabledAt: Date;
}

export interface UserSession {
  id: string;
  userId: string;
  expiresAt: Date;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: Date;
}

// Public user profile (safe to expose)
export interface PublicUserProfile {
  id: string;
  locale: string;
  kycLevel: KycLevel;
  status: UserStatus;
  createdAt: Date;
  reputationScore?: number;
  badges?: string[];
}

// ===========================================
// VERTICAL TYPES
// ===========================================

export type VerticalCode = 'REAL_ESTATE' | 'VEHICLES' | 'RECRUITING' | 'CONTACTS' | 'COLLECTIBLES';

export type VerticalStatus = 'DRAFT' | 'ACTIVE' | 'DEPRECATED';

export interface Vertical {
  code: VerticalCode;
  name: string;
  nameEn?: string | null;
  description?: string | null;
  status: VerticalStatus;
  configJson?: Record<string, unknown> | null;
  launchedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface VerticalConfig {
  minPrice?: number;
  maxPrice?: number;
  escrowHoldDays?: number;
  outcomeType?: string;
  requiredKycLevel?: KycLevel;
}

// ===========================================
// LISTING TYPES
// ===========================================

export type PriceMode = 'FIXED' | 'NEGOTIABLE' | 'AUCTION';

export type ListingStatus = 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'SUSPENDED' | 'EXPIRED' | 'SOLD';

export interface Listing {
  id: string;
  verticalCode: string;
  skilledUserId: string;
  title: string;
  description?: string | null;
  publicMetadata: Record<string, unknown>;
  priceMode: PriceMode;
  priceValue: number;
  currency: string;
  status: ListingStatus;
  viewCount: number;
  interestCount: number;
  expiresAt?: Date | null;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListingWithDetails extends Listing {
  skilledUser?: PublicUserProfile;
  realEstateDetails?: RealEstateListing;
  hasVault?: boolean;
}

// ===========================================
// REAL ESTATE TYPES
// ===========================================

export type EnergyClass = 'A4' | 'A3' | 'A2' | 'A1' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

export type RealEstatePropertyType = 'APARTMENT' | 'HOUSE' | 'VILLA' | 'COMMERCIAL' | 'LAND' | 'OTHER';

export type RealEstateCondition = 'NEW' | 'EXCELLENT' | 'GOOD' | 'TO_RENOVATE' | 'TO_BUILD';

export interface RealEstateListing {
  id: string;
  listingId: string;
  areaMacro: string;
  areaDetail?: string | null;
  areaSqm: number;
  rooms: number;
  bathrooms: number;
  floor?: number | null;
  totalFloors?: number | null;
  yearBuilt?: number | null;
  energyClass?: EnergyClass | null;
  propertyType: RealEstatePropertyType;
  condition?: RealEstateCondition | null;
  hasGarage: boolean;
  hasGarden: boolean;
  hasTerrace: boolean;
  hasElevator: boolean;
  heating?: string | null;
  exposure?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

// ===========================================
// DEAL TYPES
// ===========================================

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
  agreedAmount?: number | null;
  feeAmount?: number | null;
  currency: string;
  status: DealStatus;
  escrowRef?: string | null;
  outcomeEvidenceRef?: string | null;
  outcomeDescription?: string | null;
  outcomeVerifiedAt?: Date | null;
  completedAt?: Date | null;
  expiresAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface DealWithDetails extends Deal {
  listing?: Listing;
  scoutUser?: PublicUserProfile;
  skilledUser?: PublicUserProfile;
  contract?: Contract;
  stateHistory?: DealStateHistory[];
}

export interface DealStateHistory {
  id: string;
  dealId: string;
  fromState?: DealStatus | null;
  toState: DealStatus;
  transitionedAt: Date;
  transitionedBy?: string | null;
  reason?: string | null;
}

// ===========================================
// CONTRACT TYPES
// ===========================================

export type ContractStatus = 'DRAFT' | 'PENDING_SIGNATURES' | 'PARTIALLY_SIGNED' | 'SIGNED' | 'VOIDED';

export interface Contract {
  id: string;
  dealId: string;
  templateVersion: string;
  contentPdfRef?: string | null;
  signProviderEnvelopeId?: string | null;
  status: ContractStatus;
  signedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// ===========================================
// PAYMENT TYPES
// ===========================================

export type EscrowTransactionType = 'DEPOSIT' | 'RELEASE' | 'REFUND' | 'FEE' | 'PAYOUT';

export type EscrowTransactionStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';

export interface EscrowTransaction {
  id: string;
  dealId: string;
  pspTransactionId?: string | null;
  type: EscrowTransactionType;
  amountCents: number;
  currency: string;
  status: EscrowTransactionStatus;
  metadata?: Record<string, unknown> | null;
  createdAt: Date;
  completedAt?: Date | null;
}

export interface Wallet {
  userId: string;
  balanceCents: number;
  currency: string;
  updatedAt: Date;
}

export type ReceiptType = 'PAYMENT' | 'REFUND' | 'PAYOUT' | 'FEE';

export interface Receipt {
  id: string;
  userId: string;
  dealId?: string | null;
  type: ReceiptType;
  amount: number;
  vatAmount?: number | null;
  currency: string;
  pdfRef?: string | null;
  issuedAt: Date;
}

// ===========================================
// REPUTATION TYPES
// ===========================================

export interface Review {
  id: string;
  dealId: string;
  authorUserId: string;
  targetUserId: string;
  rating: number; // 1-5
  text?: string | null;
  hidden: boolean;
  moderatedAt?: Date | null;
  createdAt: Date;
}

export interface ReputationScore {
  id: string;
  userId: string;
  verticalCode: string;
  score: number; // 0-100
  transactionsCount: number;
  successRate: number;
  avgRating?: number | null;
  computedAt: Date;
}

export interface Badge {
  id: string;
  userId: string;
  badgeCode: string;
  earnedAt: Date;
}

// ===========================================
// COMMUNICATION TYPES
// ===========================================

export interface ChatMessage {
  id: string;
  dealId: string;
  senderUserId: string;
  content: string;
  contentRedacted?: string | null;
  sentAt: Date;
  readAt?: Date | null;
}

export type NotificationType =
  | 'DEAL_INTEREST'
  | 'DEAL_TERMS_PROPOSED'
  | 'DEAL_TERMS_ACCEPTED'
  | 'DEAL_CONTRACT_READY'
  | 'DEAL_SIGNED'
  | 'DEAL_ESCROWED'
  | 'DEAL_OUTCOME_SUBMITTED'
  | 'DEAL_OUTCOME_CONFIRMED'
  | 'DEAL_COMPLETED'
  | 'DEAL_DISPUTED'
  | 'DEAL_REFUNDED'
  | 'DEAL_EXPIRED'
  | 'DEAL_MESSAGE'
  | 'REVIEW_RECEIVED'
  | 'KYC_APPROVED'
  | 'KYC_REJECTED'
  | 'PAYOUT_COMPLETED'
  | 'SYSTEM';

export type NotificationChannel = 'PUSH' | 'EMAIL' | 'IN_APP';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body?: string | null;
  payloadJson?: Record<string, unknown> | null;
  channels: NotificationChannel[];
  deliveredAt?: Date | null;
  readAt?: Date | null;
  createdAt: Date;
}

// ===========================================
// DISPUTE TYPES
// ===========================================

export type DisputeCategory =
  | 'OUTCOME_CONTESTED'
  | 'QUALITY_ISSUE'
  | 'FRAUD_SUSPECTED'
  | 'COMMUNICATION_ISSUE'
  | 'OTHER';

export type DisputeStatus = 'OPEN' | 'ASSIGNED' | 'INVESTIGATING' | 'RESOLVED' | 'ESCALATED';

export type DisputeDecision = 'FAVOR_SCOUT' | 'FAVOR_SKILLED' | 'PARTIAL' | 'NO_ACTION';

export interface Dispute {
  id: string;
  dealId: string;
  openerUserId: string;
  category: DisputeCategory;
  reasonText: string;
  status: DisputeStatus;
  assignedModeratorId?: string | null;
  decisionText?: string | null;
  decision?: DisputeDecision | null;
  decisionPayoutJson?: Record<string, unknown> | null;
  openedAt: Date;
  resolvedAt?: Date | null;
}

export interface DisputeEvidence {
  id: string;
  disputeId: string;
  uploadedByUserId: string;
  fileRef: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  description?: string | null;
  uploadedAt: Date;
}

// ===========================================
// VAULT TYPES
// ===========================================

export interface Vault {
  id: string;
  listingId: string;
  encryptedBlobRef: string;
  checksumSha256: string;
  createdAt: Date;
}

export interface VaultPayload {
  content: Record<string, unknown>;
  attachments?: VaultAttachment[];
}

export interface VaultAttachment {
  filename: string;
  mimeType: string;
  size: number;
  url?: string;
}

export interface VaultAccessLog {
  id: string;
  vaultId: string;
  accessorUserId: string;
  dealId: string;
  ipAddress?: string | null;
  accessedAt: Date;
}

// ===========================================
// AUDIT TYPES
// ===========================================

export interface AuditEvent {
  id: string;
  eventType: string;
  entityType?: string | null;
  entityId?: string | null;
  actorId?: string | null;
  actorType?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  payload?: Record<string, unknown> | null;
  occurredAt: Date;
}

// ===========================================
// API TYPES
// ===========================================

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

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  stack?: string; // Only in development
}

// ===========================================
// AUTH TYPES
// ===========================================

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthUser extends User {
  roles: UserRole[];
}

export interface JwtPayload {
  sub: string; // userId
  email: string;
  roles: { verticalCode: string; role: RoleType }[];
  iat: number;
  exp: number;
}

// ===========================================
// SEARCH TYPES
// ===========================================

export interface SearchFilters {
  q?: string;
  verticalCode?: VerticalCode;
  priceMin?: number;
  priceMax?: number;
  status?: ListingStatus;
  // Real estate specific
  areaMacro?: string;
  areaSqmMin?: number;
  areaSqmMax?: number;
  roomsMin?: number;
  roomsMax?: number;
  propertyType?: RealEstatePropertyType;
  // Geo search
  lat?: number;
  lng?: number;
  radiusKm?: number;
}

export interface SearchResult<T> extends PaginatedResponse<T> {
  facets?: Record<string, FacetValue[]>;
  processingTimeMs?: number;
}

export interface FacetValue {
  value: string;
  count: number;
}
