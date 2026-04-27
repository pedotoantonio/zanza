"use strict";
// @zanza/shared - Validators
// Zod schemas for validation
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchListingsSchema = exports.paginationSchema = exports.submitReviewSchema = exports.resolveDisputeSchema = exports.openDisputeSchema = exports.confirmOutcomeSchema = exports.submitOutcomeSchema = exports.rejectDealSchema = exports.acceptTermsSchema = exports.proposeTermsSchema = exports.manifestInterestSchema = exports.vaultPayloadSchema = exports.realEstateMetadataSchema = exports.updateListingSchema = exports.createListingSchema = exports.updateProfileSchema = exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.refreshTokenSchema = exports.loginSchema = exports.registerSchema = exports.uuidSchema = exports.phoneSchema = exports.passwordSchema = exports.emailSchema = void 0;
const zod_1 = require("zod");
// ============================================
// Common validators
// ============================================
exports.emailSchema = zod_1.z.string().email('Invalid email address');
exports.passwordSchema = zod_1.z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');
exports.phoneSchema = zod_1.z
    .string()
    .regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number (E.164 format)');
exports.uuidSchema = zod_1.z.string().uuid('Invalid UUID');
// ============================================
// Auth validators
// ============================================
exports.registerSchema = zod_1.z.object({
    email: exports.emailSchema,
    password: exports.passwordSchema,
    phone: exports.phoneSchema.optional(),
    locale: zod_1.z.enum(['it', 'en']).default('it'),
});
exports.loginSchema = zod_1.z.object({
    email: exports.emailSchema,
    password: zod_1.z.string().min(1, 'Password is required'),
});
exports.refreshTokenSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(1, 'Refresh token is required'),
});
exports.forgotPasswordSchema = zod_1.z.object({
    email: exports.emailSchema,
});
exports.resetPasswordSchema = zod_1.z.object({
    token: zod_1.z.string().min(1, 'Reset token is required'),
    password: exports.passwordSchema,
});
// ============================================
// User validators
// ============================================
exports.updateProfileSchema = zod_1.z.object({
    phone: exports.phoneSchema.optional(),
    locale: zod_1.z.enum(['it', 'en']).optional(),
});
// ============================================
// Listing validators
// ============================================
exports.createListingSchema = zod_1.z.object({
    verticalCode: zod_1.z.enum(['REAL_ESTATE', 'VEHICLES', 'RECRUITING', 'CONTACTS', 'COLLECTIBLES']),
    title: zod_1.z.string().min(5, 'Title must be at least 5 characters').max(200),
    publicMetadata: zod_1.z.record(zod_1.z.unknown()),
    priceMode: zod_1.z.enum(['FIXED', 'NEGOTIABLE', 'AUCTION']),
    priceValue: zod_1.z.number().positive('Price must be positive'),
    expiresAt: zod_1.z.string().datetime().optional(),
});
exports.updateListingSchema = exports.createListingSchema.partial();
// Real estate specific validators
exports.realEstateMetadataSchema = zod_1.z.object({
    areaMacro: zod_1.z.string().min(1),
    areaSqm: zod_1.z.number().positive(),
    rooms: zod_1.z.number().int().positive(),
    bathrooms: zod_1.z.number().int().nonnegative(),
    floor: zod_1.z.number().int().optional(),
    yearBuilt: zod_1.z.number().int().min(1800).max(new Date().getFullYear() + 5).optional(),
    energyClass: zod_1.z.enum(['A4', 'A3', 'A2', 'A1', 'B', 'C', 'D', 'E', 'F', 'G']).optional(),
    propertyType: zod_1.z.enum(['APARTMENT', 'HOUSE', 'VILLA', 'COMMERCIAL', 'LAND', 'OTHER']),
    condition: zod_1.z.enum(['NEW', 'EXCELLENT', 'GOOD', 'TO_RENOVATE', 'TO_BUILD']).optional(),
    hasGarage: zod_1.z.boolean().optional(),
    hasGarden: zod_1.z.boolean().optional(),
    latitude: zod_1.z.number().min(-90).max(90).optional(),
    longitude: zod_1.z.number().min(-180).max(180).optional(),
});
// ============================================
// Vault validators
// ============================================
exports.vaultPayloadSchema = zod_1.z.object({
    content: zod_1.z.record(zod_1.z.unknown()),
    attachments: zod_1.z
        .array(zod_1.z.object({
        filename: zod_1.z.string(),
        mimeType: zod_1.z.string(),
        size: zod_1.z.number().positive(),
    }))
        .optional(),
});
// ============================================
// Deal validators
// ============================================
exports.manifestInterestSchema = zod_1.z.object({
    listingId: exports.uuidSchema,
    message: zod_1.z.string().max(1000).optional(),
});
exports.proposeTermsSchema = zod_1.z.object({
    dealId: exports.uuidSchema,
    proposedAmount: zod_1.z.number().positive(),
    message: zod_1.z.string().max(1000).optional(),
});
exports.acceptTermsSchema = zod_1.z.object({
    dealId: exports.uuidSchema,
});
exports.rejectDealSchema = zod_1.z.object({
    dealId: exports.uuidSchema,
    reason: zod_1.z.string().min(10).max(500),
});
exports.submitOutcomeSchema = zod_1.z.object({
    dealId: exports.uuidSchema,
    evidenceDescription: zod_1.z.string().min(10).max(2000),
});
exports.confirmOutcomeSchema = zod_1.z.object({
    dealId: exports.uuidSchema,
    confirmed: zod_1.z.boolean(),
    contestReason: zod_1.z.string().max(1000).optional(),
});
// ============================================
// Dispute validators
// ============================================
exports.openDisputeSchema = zod_1.z.object({
    dealId: exports.uuidSchema,
    category: zod_1.z.enum(['OUTCOME_CONTESTED', 'QUALITY_ISSUE', 'FRAUD_SUSPECTED', 'OTHER']),
    reasonText: zod_1.z.string().min(20).max(2000),
});
exports.resolveDisputeSchema = zod_1.z.object({
    disputeId: exports.uuidSchema,
    decision: zod_1.z.enum(['FAVOR_SCOUT', 'FAVOR_SKILLED', 'PARTIAL', 'NO_ACTION']),
    decisionText: zod_1.z.string().min(10).max(2000),
    payoutSplit: zod_1.z
        .object({
        scoutPercent: zod_1.z.number().min(0).max(100),
        skilledPercent: zod_1.z.number().min(0).max(100),
    })
        .optional(),
});
// ============================================
// Review validators
// ============================================
exports.submitReviewSchema = zod_1.z.object({
    dealId: exports.uuidSchema,
    rating: zod_1.z.number().int().min(1).max(5),
    text: zod_1.z.string().min(10).max(1000),
});
// ============================================
// Pagination validators
// ============================================
exports.paginationSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().default(1),
    limit: zod_1.z.coerce.number().int().positive().max(100).default(20),
    sortBy: zod_1.z.string().optional(),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
// ============================================
// Search validators
// ============================================
exports.searchListingsSchema = zod_1.z.object({
    q: zod_1.z.string().optional(),
    verticalCode: zod_1.z.enum(['REAL_ESTATE', 'VEHICLES', 'RECRUITING', 'CONTACTS', 'COLLECTIBLES']).optional(),
    priceMin: zod_1.z.coerce.number().nonnegative().optional(),
    priceMax: zod_1.z.coerce.number().positive().optional(),
    status: zod_1.z.enum(['PUBLISHED']).optional(),
    // Real estate specific filters
    areaMacro: zod_1.z.string().optional(),
    areaSqmMin: zod_1.z.coerce.number().positive().optional(),
    areaSqmMax: zod_1.z.coerce.number().positive().optional(),
    roomsMin: zod_1.z.coerce.number().int().positive().optional(),
    roomsMax: zod_1.z.coerce.number().int().positive().optional(),
    propertyType: zod_1.z.enum(['APARTMENT', 'HOUSE', 'VILLA', 'COMMERCIAL', 'LAND', 'OTHER']).optional(),
    // Geo search
    lat: zod_1.z.coerce.number().min(-90).max(90).optional(),
    lng: zod_1.z.coerce.number().min(-180).max(180).optional(),
    radiusKm: zod_1.z.coerce.number().positive().max(100).optional(),
    // Pagination
    ...exports.paginationSchema.shape,
});
//# sourceMappingURL=index.js.map