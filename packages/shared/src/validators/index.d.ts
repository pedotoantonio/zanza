import { z } from 'zod';
export declare const emailSchema: z.ZodString;
export declare const passwordSchema: z.ZodString;
export declare const phoneSchema: z.ZodString;
export declare const uuidSchema: z.ZodString;
export declare const registerSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
    phone: z.ZodOptional<z.ZodString>;
    locale: z.ZodDefault<z.ZodEnum<["it", "en"]>>;
}, "strip", z.ZodTypeAny, {
    locale: "it" | "en";
    email: string;
    password: string;
    phone?: string | undefined;
}, {
    email: string;
    password: string;
    locale?: "it" | "en" | undefined;
    phone?: string | undefined;
}>;
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export declare const refreshTokenSchema: z.ZodObject<{
    refreshToken: z.ZodString;
}, "strip", z.ZodTypeAny, {
    refreshToken: string;
}, {
    refreshToken: string;
}>;
export declare const forgotPasswordSchema: z.ZodObject<{
    email: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
}, {
    email: string;
}>;
export declare const resetPasswordSchema: z.ZodObject<{
    token: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    password: string;
    token: string;
}, {
    password: string;
    token: string;
}>;
export declare const updateProfileSchema: z.ZodObject<{
    phone: z.ZodOptional<z.ZodString>;
    locale: z.ZodOptional<z.ZodEnum<["it", "en"]>>;
}, "strip", z.ZodTypeAny, {
    locale?: "it" | "en" | undefined;
    phone?: string | undefined;
}, {
    locale?: "it" | "en" | undefined;
    phone?: string | undefined;
}>;
export declare const createListingSchema: z.ZodObject<{
    verticalCode: z.ZodEnum<["REAL_ESTATE", "VEHICLES", "RECRUITING", "CONTACTS", "COLLECTIBLES"]>;
    title: z.ZodString;
    publicMetadata: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    priceMode: z.ZodEnum<["FIXED", "NEGOTIABLE", "AUCTION"]>;
    priceValue: z.ZodNumber;
    expiresAt: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    title: string;
    verticalCode: "REAL_ESTATE" | "VEHICLES" | "RECRUITING" | "CONTACTS" | "COLLECTIBLES";
    publicMetadata: Record<string, unknown>;
    priceMode: "FIXED" | "NEGOTIABLE" | "AUCTION";
    priceValue: number;
    expiresAt?: string | undefined;
}, {
    title: string;
    verticalCode: "REAL_ESTATE" | "VEHICLES" | "RECRUITING" | "CONTACTS" | "COLLECTIBLES";
    publicMetadata: Record<string, unknown>;
    priceMode: "FIXED" | "NEGOTIABLE" | "AUCTION";
    priceValue: number;
    expiresAt?: string | undefined;
}>;
export declare const updateListingSchema: z.ZodObject<{
    verticalCode: z.ZodOptional<z.ZodEnum<["REAL_ESTATE", "VEHICLES", "RECRUITING", "CONTACTS", "COLLECTIBLES"]>>;
    title: z.ZodOptional<z.ZodString>;
    publicMetadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    priceMode: z.ZodOptional<z.ZodEnum<["FIXED", "NEGOTIABLE", "AUCTION"]>>;
    priceValue: z.ZodOptional<z.ZodNumber>;
    expiresAt: z.ZodOptional<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    title?: string | undefined;
    verticalCode?: "REAL_ESTATE" | "VEHICLES" | "RECRUITING" | "CONTACTS" | "COLLECTIBLES" | undefined;
    publicMetadata?: Record<string, unknown> | undefined;
    priceMode?: "FIXED" | "NEGOTIABLE" | "AUCTION" | undefined;
    priceValue?: number | undefined;
    expiresAt?: string | undefined;
}, {
    title?: string | undefined;
    verticalCode?: "REAL_ESTATE" | "VEHICLES" | "RECRUITING" | "CONTACTS" | "COLLECTIBLES" | undefined;
    publicMetadata?: Record<string, unknown> | undefined;
    priceMode?: "FIXED" | "NEGOTIABLE" | "AUCTION" | undefined;
    priceValue?: number | undefined;
    expiresAt?: string | undefined;
}>;
export declare const realEstateMetadataSchema: z.ZodObject<{
    areaMacro: z.ZodString;
    areaSqm: z.ZodNumber;
    rooms: z.ZodNumber;
    bathrooms: z.ZodNumber;
    floor: z.ZodOptional<z.ZodNumber>;
    yearBuilt: z.ZodOptional<z.ZodNumber>;
    energyClass: z.ZodOptional<z.ZodEnum<["A4", "A3", "A2", "A1", "B", "C", "D", "E", "F", "G"]>>;
    propertyType: z.ZodEnum<["APARTMENT", "HOUSE", "VILLA", "COMMERCIAL", "LAND", "OTHER"]>;
    condition: z.ZodOptional<z.ZodEnum<["NEW", "EXCELLENT", "GOOD", "TO_RENOVATE", "TO_BUILD"]>>;
    hasGarage: z.ZodOptional<z.ZodBoolean>;
    hasGarden: z.ZodOptional<z.ZodBoolean>;
    latitude: z.ZodOptional<z.ZodNumber>;
    longitude: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    areaMacro: string;
    areaSqm: number;
    rooms: number;
    bathrooms: number;
    propertyType: "APARTMENT" | "HOUSE" | "VILLA" | "COMMERCIAL" | "LAND" | "OTHER";
    floor?: number | undefined;
    yearBuilt?: number | undefined;
    energyClass?: "A4" | "A3" | "A2" | "A1" | "B" | "C" | "D" | "E" | "F" | "G" | undefined;
    condition?: "NEW" | "EXCELLENT" | "GOOD" | "TO_RENOVATE" | "TO_BUILD" | undefined;
    hasGarage?: boolean | undefined;
    hasGarden?: boolean | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
}, {
    areaMacro: string;
    areaSqm: number;
    rooms: number;
    bathrooms: number;
    propertyType: "APARTMENT" | "HOUSE" | "VILLA" | "COMMERCIAL" | "LAND" | "OTHER";
    floor?: number | undefined;
    yearBuilt?: number | undefined;
    energyClass?: "A4" | "A3" | "A2" | "A1" | "B" | "C" | "D" | "E" | "F" | "G" | undefined;
    condition?: "NEW" | "EXCELLENT" | "GOOD" | "TO_RENOVATE" | "TO_BUILD" | undefined;
    hasGarage?: boolean | undefined;
    hasGarden?: boolean | undefined;
    latitude?: number | undefined;
    longitude?: number | undefined;
}>;
export declare const vaultPayloadSchema: z.ZodObject<{
    content: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    attachments: z.ZodOptional<z.ZodArray<z.ZodObject<{
        filename: z.ZodString;
        mimeType: z.ZodString;
        size: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        filename: string;
        mimeType: string;
        size: number;
    }, {
        filename: string;
        mimeType: string;
        size: number;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    content: Record<string, unknown>;
    attachments?: {
        filename: string;
        mimeType: string;
        size: number;
    }[] | undefined;
}, {
    content: Record<string, unknown>;
    attachments?: {
        filename: string;
        mimeType: string;
        size: number;
    }[] | undefined;
}>;
export declare const manifestInterestSchema: z.ZodObject<{
    listingId: z.ZodString;
    message: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    listingId: string;
    message?: string | undefined;
}, {
    listingId: string;
    message?: string | undefined;
}>;
export declare const proposeTermsSchema: z.ZodObject<{
    dealId: z.ZodString;
    proposedAmount: z.ZodNumber;
    message: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    dealId: string;
    proposedAmount: number;
    message?: string | undefined;
}, {
    dealId: string;
    proposedAmount: number;
    message?: string | undefined;
}>;
export declare const acceptTermsSchema: z.ZodObject<{
    dealId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    dealId: string;
}, {
    dealId: string;
}>;
export declare const rejectDealSchema: z.ZodObject<{
    dealId: z.ZodString;
    reason: z.ZodString;
}, "strip", z.ZodTypeAny, {
    dealId: string;
    reason: string;
}, {
    dealId: string;
    reason: string;
}>;
export declare const submitOutcomeSchema: z.ZodObject<{
    dealId: z.ZodString;
    evidenceDescription: z.ZodString;
}, "strip", z.ZodTypeAny, {
    dealId: string;
    evidenceDescription: string;
}, {
    dealId: string;
    evidenceDescription: string;
}>;
export declare const confirmOutcomeSchema: z.ZodObject<{
    dealId: z.ZodString;
    confirmed: z.ZodBoolean;
    contestReason: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    dealId: string;
    confirmed: boolean;
    contestReason?: string | undefined;
}, {
    dealId: string;
    confirmed: boolean;
    contestReason?: string | undefined;
}>;
export declare const openDisputeSchema: z.ZodObject<{
    dealId: z.ZodString;
    category: z.ZodEnum<["OUTCOME_CONTESTED", "QUALITY_ISSUE", "FRAUD_SUSPECTED", "OTHER"]>;
    reasonText: z.ZodString;
}, "strip", z.ZodTypeAny, {
    dealId: string;
    category: "OTHER" | "OUTCOME_CONTESTED" | "QUALITY_ISSUE" | "FRAUD_SUSPECTED";
    reasonText: string;
}, {
    dealId: string;
    category: "OTHER" | "OUTCOME_CONTESTED" | "QUALITY_ISSUE" | "FRAUD_SUSPECTED";
    reasonText: string;
}>;
export declare const resolveDisputeSchema: z.ZodObject<{
    disputeId: z.ZodString;
    decision: z.ZodEnum<["FAVOR_SCOUT", "FAVOR_SKILLED", "PARTIAL", "NO_ACTION"]>;
    decisionText: z.ZodString;
    payoutSplit: z.ZodOptional<z.ZodObject<{
        scoutPercent: z.ZodNumber;
        skilledPercent: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        scoutPercent: number;
        skilledPercent: number;
    }, {
        scoutPercent: number;
        skilledPercent: number;
    }>>;
}, "strip", z.ZodTypeAny, {
    disputeId: string;
    decision: "FAVOR_SCOUT" | "FAVOR_SKILLED" | "PARTIAL" | "NO_ACTION";
    decisionText: string;
    payoutSplit?: {
        scoutPercent: number;
        skilledPercent: number;
    } | undefined;
}, {
    disputeId: string;
    decision: "FAVOR_SCOUT" | "FAVOR_SKILLED" | "PARTIAL" | "NO_ACTION";
    decisionText: string;
    payoutSplit?: {
        scoutPercent: number;
        skilledPercent: number;
    } | undefined;
}>;
export declare const submitReviewSchema: z.ZodObject<{
    dealId: z.ZodString;
    rating: z.ZodNumber;
    text: z.ZodString;
}, "strip", z.ZodTypeAny, {
    text: string;
    dealId: string;
    rating: number;
}, {
    text: string;
    dealId: string;
    rating: number;
}>;
export declare const paginationSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    sortBy: z.ZodOptional<z.ZodString>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortOrder: "desc" | "asc";
    sortBy?: string | undefined;
}, {
    page?: number | undefined;
    limit?: number | undefined;
    sortBy?: string | undefined;
    sortOrder?: "desc" | "asc" | undefined;
}>;
export declare const searchListingsSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    sortBy: z.ZodOptional<z.ZodString>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    q: z.ZodOptional<z.ZodString>;
    verticalCode: z.ZodOptional<z.ZodEnum<["REAL_ESTATE", "VEHICLES", "RECRUITING", "CONTACTS", "COLLECTIBLES"]>>;
    priceMin: z.ZodOptional<z.ZodNumber>;
    priceMax: z.ZodOptional<z.ZodNumber>;
    status: z.ZodOptional<z.ZodEnum<["PUBLISHED"]>>;
    areaMacro: z.ZodOptional<z.ZodString>;
    areaSqmMin: z.ZodOptional<z.ZodNumber>;
    areaSqmMax: z.ZodOptional<z.ZodNumber>;
    roomsMin: z.ZodOptional<z.ZodNumber>;
    roomsMax: z.ZodOptional<z.ZodNumber>;
    propertyType: z.ZodOptional<z.ZodEnum<["APARTMENT", "HOUSE", "VILLA", "COMMERCIAL", "LAND", "OTHER"]>>;
    lat: z.ZodOptional<z.ZodNumber>;
    lng: z.ZodOptional<z.ZodNumber>;
    radiusKm: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    sortOrder: "desc" | "asc";
    q?: string | undefined;
    status?: "PUBLISHED" | undefined;
    verticalCode?: "REAL_ESTATE" | "VEHICLES" | "RECRUITING" | "CONTACTS" | "COLLECTIBLES" | undefined;
    areaMacro?: string | undefined;
    propertyType?: "APARTMENT" | "HOUSE" | "VILLA" | "COMMERCIAL" | "LAND" | "OTHER" | undefined;
    priceMin?: number | undefined;
    priceMax?: number | undefined;
    areaSqmMin?: number | undefined;
    areaSqmMax?: number | undefined;
    roomsMin?: number | undefined;
    roomsMax?: number | undefined;
    lat?: number | undefined;
    lng?: number | undefined;
    radiusKm?: number | undefined;
    sortBy?: string | undefined;
}, {
    q?: string | undefined;
    page?: number | undefined;
    status?: "PUBLISHED" | undefined;
    verticalCode?: "REAL_ESTATE" | "VEHICLES" | "RECRUITING" | "CONTACTS" | "COLLECTIBLES" | undefined;
    limit?: number | undefined;
    areaMacro?: string | undefined;
    propertyType?: "APARTMENT" | "HOUSE" | "VILLA" | "COMMERCIAL" | "LAND" | "OTHER" | undefined;
    priceMin?: number | undefined;
    priceMax?: number | undefined;
    areaSqmMin?: number | undefined;
    areaSqmMax?: number | undefined;
    roomsMin?: number | undefined;
    roomsMax?: number | undefined;
    lat?: number | undefined;
    lng?: number | undefined;
    radiusKm?: number | undefined;
    sortBy?: string | undefined;
    sortOrder?: "desc" | "asc" | undefined;
}>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateListingInput = z.infer<typeof createListingSchema>;
export type RealEstateMetadata = z.infer<typeof realEstateMetadataSchema>;
export type SearchListingsInput = z.infer<typeof searchListingsSchema>;
export type ManifestInterestInput = z.infer<typeof manifestInterestSchema>;
export type OpenDisputeInput = z.infer<typeof openDisputeSchema>;
export type SubmitReviewInput = z.infer<typeof submitReviewSchema>;
//# sourceMappingURL=index.d.ts.map