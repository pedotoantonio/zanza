// @zanza/shared - Validators
// Zod schemas for validation

import { z } from 'zod';

// ============================================
// Common validators
// ============================================

export const emailSchema = z.string().email('Invalid email address');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

export const phoneSchema = z
  .string()
  .regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number (E.164 format)');

export const uuidSchema = z.string().uuid('Invalid UUID');

// ============================================
// Auth validators
// ============================================

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  phone: phoneSchema.optional(),
  locale: z.enum(['it', 'en']).default('it'),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: passwordSchema,
});

// ============================================
// User validators
// ============================================

export const updateProfileSchema = z.object({
  phone: phoneSchema.optional(),
  locale: z.enum(['it', 'en']).optional(),
});

// ============================================
// Listing validators
// ============================================

export const createListingSchema = z.object({
  verticalCode: z.enum(['REAL_ESTATE', 'VEHICLES', 'RECRUITING', 'CONTACTS', 'COLLECTIBLES']),
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  publicMetadata: z.record(z.unknown()),
  priceMode: z.enum(['FIXED', 'NEGOTIABLE', 'AUCTION']),
  priceValue: z.number().positive('Price must be positive'),
  expiresAt: z.string().datetime().optional(),
});

export const updateListingSchema = createListingSchema.partial();

// Real estate specific validators
export const realEstateMetadataSchema = z.object({
  areaMacro: z.string().min(1),
  areaSqm: z.number().positive(),
  rooms: z.number().int().positive(),
  bathrooms: z.number().int().nonnegative(),
  floor: z.number().int().optional(),
  yearBuilt: z.number().int().min(1800).max(new Date().getFullYear() + 5).optional(),
  energyClass: z.enum(['A4', 'A3', 'A2', 'A1', 'B', 'C', 'D', 'E', 'F', 'G']).optional(),
  propertyType: z.enum(['APARTMENT', 'HOUSE', 'VILLA', 'COMMERCIAL', 'LAND', 'OTHER']),
  condition: z.enum(['NEW', 'EXCELLENT', 'GOOD', 'TO_RENOVATE', 'TO_BUILD']).optional(),
  hasGarage: z.boolean().optional(),
  hasGarden: z.boolean().optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

// ============================================
// Vault validators
// ============================================

export const vaultPayloadSchema = z.object({
  content: z.record(z.unknown()),
  attachments: z
    .array(
      z.object({
        filename: z.string(),
        mimeType: z.string(),
        size: z.number().positive(),
      }),
    )
    .optional(),
});

// ============================================
// Deal validators
// ============================================

export const manifestInterestSchema = z.object({
  listingId: uuidSchema,
  message: z.string().max(1000).optional(),
});

export const proposeTermsSchema = z.object({
  dealId: uuidSchema,
  proposedAmount: z.number().positive(),
  message: z.string().max(1000).optional(),
});

export const acceptTermsSchema = z.object({
  dealId: uuidSchema,
});

export const rejectDealSchema = z.object({
  dealId: uuidSchema,
  reason: z.string().min(10).max(500),
});

export const submitOutcomeSchema = z.object({
  dealId: uuidSchema,
  evidenceDescription: z.string().min(10).max(2000),
});

export const confirmOutcomeSchema = z.object({
  dealId: uuidSchema,
  confirmed: z.boolean(),
  contestReason: z.string().max(1000).optional(),
});

// ============================================
// Dispute validators
// ============================================

export const openDisputeSchema = z.object({
  dealId: uuidSchema,
  category: z.enum(['OUTCOME_CONTESTED', 'QUALITY_ISSUE', 'FRAUD_SUSPECTED', 'OTHER']),
  reasonText: z.string().min(20).max(2000),
});

export const resolveDisputeSchema = z.object({
  disputeId: uuidSchema,
  decision: z.enum(['FAVOR_SCOUT', 'FAVOR_SKILLED', 'PARTIAL', 'NO_ACTION']),
  decisionText: z.string().min(10).max(2000),
  payoutSplit: z
    .object({
      scoutPercent: z.number().min(0).max(100),
      skilledPercent: z.number().min(0).max(100),
    })
    .optional(),
});

// ============================================
// Review validators
// ============================================

export const submitReviewSchema = z.object({
  dealId: uuidSchema,
  rating: z.number().int().min(1).max(5),
  text: z.string().min(10).max(1000),
});

// ============================================
// Pagination validators
// ============================================

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// ============================================
// Search validators
// ============================================

export const searchListingsSchema = z.object({
  q: z.string().optional(),
  verticalCode: z.enum(['REAL_ESTATE', 'VEHICLES', 'RECRUITING', 'CONTACTS', 'COLLECTIBLES']).optional(),
  priceMin: z.coerce.number().nonnegative().optional(),
  priceMax: z.coerce.number().positive().optional(),
  status: z.enum(['PUBLISHED']).optional(),
  // Real estate specific filters
  areaMacro: z.string().optional(),
  areaSqmMin: z.coerce.number().positive().optional(),
  areaSqmMax: z.coerce.number().positive().optional(),
  roomsMin: z.coerce.number().int().positive().optional(),
  roomsMax: z.coerce.number().int().positive().optional(),
  propertyType: z.enum(['APARTMENT', 'HOUSE', 'VILLA', 'COMMERCIAL', 'LAND', 'OTHER']).optional(),
  // Geo search
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().positive().max(100).optional(),
  // Pagination
  ...paginationSchema.shape,
});

// Type exports
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateListingInput = z.infer<typeof createListingSchema>;
export type RealEstateMetadata = z.infer<typeof realEstateMetadataSchema>;
export type SearchListingsInput = z.infer<typeof searchListingsSchema>;
export type ManifestInterestInput = z.infer<typeof manifestInterestSchema>;
export type OpenDisputeInput = z.infer<typeof openDisputeSchema>;
export type SubmitReviewInput = z.infer<typeof submitReviewSchema>;
