export declare const APP_NAME = "Zanz\u00E0";
export declare const APP_TAGLINE = "Knowledge has value";
export declare const APP_TAGLINE_IT = "La conoscenza ha valore";
export declare const COLORS: {
    readonly primary: {
        readonly 50: "#FFF7ED";
        readonly 100: "#FFEDD5";
        readonly 200: "#FED7AA";
        readonly 300: "#FDBA74";
        readonly 400: "#FB923C";
        readonly 500: "#F97316";
        readonly 600: "#EA580C";
        readonly 700: "#C2410C";
        readonly 800: "#9A3412";
        readonly 900: "#7C2D12";
        readonly 950: "#431407";
    };
    readonly secondary: {
        readonly 50: "#F8FAFC";
        readonly 100: "#F1F5F9";
        readonly 200: "#E2E8F0";
        readonly 300: "#CBD5E1";
        readonly 400: "#94A3B8";
        readonly 500: "#64748B";
        readonly 600: "#475569";
        readonly 700: "#334155";
        readonly 800: "#1E293B";
        readonly 900: "#0F172A";
        readonly 950: "#020617";
    };
    readonly success: {
        readonly 50: "#F0FDF4";
        readonly 500: "#22C55E";
        readonly 700: "#15803D";
    };
    readonly warning: {
        readonly 50: "#FFFBEB";
        readonly 500: "#F59E0B";
        readonly 700: "#B45309";
    };
    readonly error: {
        readonly 50: "#FEF2F2";
        readonly 500: "#EF4444";
        readonly 700: "#B91C1C";
    };
    readonly trust: {
        readonly 50: "#F0F9FF";
        readonly 500: "#0EA5E9";
        readonly 700: "#0369A1";
    };
};
export declare const DEAL_STATES: {
    readonly INTEREST_MANIFESTED: "INTEREST_MANIFESTED";
    readonly TERMS_PROPOSED: "TERMS_PROPOSED";
    readonly TERMS_ACCEPTED: "TERMS_ACCEPTED";
    readonly CONTRACT_PENDING: "CONTRACT_PENDING";
    readonly CONTRACT_SIGNED: "CONTRACT_SIGNED";
    readonly ESCROWED: "ESCROWED";
    readonly OUTCOME_PENDING: "OUTCOME_PENDING";
    readonly OUTCOME_CONFIRMED: "OUTCOME_CONFIRMED";
    readonly COMPLETED: "COMPLETED";
    readonly DISPUTED: "DISPUTED";
    readonly REFUNDED: "REFUNDED";
    readonly REJECTED: "REJECTED";
    readonly EXPIRED: "EXPIRED";
};
export declare const DEAL_TRANSITIONS: {
    readonly INTEREST_MANIFESTED: readonly ["TERMS_PROPOSED", "REJECTED", "EXPIRED"];
    readonly TERMS_PROPOSED: readonly ["TERMS_ACCEPTED", "TERMS_PROPOSED", "REJECTED", "EXPIRED"];
    readonly TERMS_ACCEPTED: readonly ["CONTRACT_PENDING", "REJECTED", "EXPIRED"];
    readonly CONTRACT_PENDING: readonly ["CONTRACT_SIGNED", "REJECTED", "EXPIRED"];
    readonly CONTRACT_SIGNED: readonly ["ESCROWED", "REJECTED", "EXPIRED"];
    readonly ESCROWED: readonly ["OUTCOME_PENDING", "DISPUTED", "EXPIRED"];
    readonly OUTCOME_PENDING: readonly ["OUTCOME_CONFIRMED", "DISPUTED"];
    readonly OUTCOME_CONFIRMED: readonly ["COMPLETED"];
    readonly DISPUTED: readonly ["REFUNDED", "COMPLETED"];
    readonly COMPLETED: readonly [];
    readonly REFUNDED: readonly [];
    readonly REJECTED: readonly [];
    readonly EXPIRED: readonly [];
};
export declare const LISTING_STATES: {
    readonly DRAFT: "DRAFT";
    readonly PENDING_REVIEW: "PENDING_REVIEW";
    readonly PUBLISHED: "PUBLISHED";
    readonly SUSPENDED: "SUSPENDED";
    readonly EXPIRED: "EXPIRED";
    readonly SOLD: "SOLD";
};
export declare const USER_ROLES: {
    readonly VISITOR: "VISITOR";
    readonly SKILLED: "SKILLED";
    readonly SCOUT: "SCOUT";
    readonly SCOUT_PRO: "SCOUT_PRO";
    readonly MODERATOR: "MODERATOR";
    readonly ADMIN: "ADMIN";
};
export declare const ROLE_HIERARCHY: {
    readonly VISITOR: 0;
    readonly SCOUT: 1;
    readonly SCOUT_PRO: 2;
    readonly SKILLED: 2;
    readonly MODERATOR: 3;
    readonly ADMIN: 4;
};
export declare const VERTICALS: {
    readonly REAL_ESTATE: {
        readonly code: "REAL_ESTATE";
        readonly name: "Immobiliare";
        readonly nameEn: "Real Estate";
        readonly description: "Segnalazioni di opportunità immobiliari residenziali";
        readonly enabled: true;
    };
    readonly VEHICLES: {
        readonly code: "VEHICLES";
        readonly name: "Veicoli Rari";
        readonly nameEn: "Rare Vehicles";
        readonly description: "Auto e moto da collezione, veicoli storici";
        readonly enabled: false;
    };
    readonly RECRUITING: {
        readonly code: "RECRUITING";
        readonly name: "Recruiting";
        readonly nameEn: "Recruiting";
        readonly description: "Contatti e opportunità professionali";
        readonly enabled: false;
    };
    readonly CONTACTS: {
        readonly code: "CONTACTS";
        readonly name: "Contatti Specialistici";
        readonly nameEn: "Specialist Contacts";
        readonly description: "Professionisti e fornitori difficili da trovare";
        readonly enabled: false;
    };
    readonly COLLECTIBLES: {
        readonly code: "COLLECTIBLES";
        readonly name: "Collezionismo";
        readonly nameEn: "Collectibles";
        readonly description: "Arte, antiquariato, oggetti da collezione";
        readonly enabled: false;
    };
};
export declare const KYC_LEVELS: {
    readonly NONE: 0;
    readonly BASIC: 1;
    readonly VERIFIED: 2;
    readonly ENHANCED: 3;
};
export declare const PLATFORM_FEE_PERCENT = 10;
export declare const ESCROW_HOLD_DAYS_DEFAULT = 30;
export declare const ESCROW_HOLD_DAYS_MAX = 90;
export declare const LISTING_EXPIRY_DAYS_DEFAULT = 90;
export declare const DEAL_EXPIRY_HOURS = 72;
export declare const LIMITS: {
    readonly PASSWORD_MIN_LENGTH: 8;
    readonly PASSWORD_MAX_LENGTH: 128;
    readonly TITLE_MIN_LENGTH: 5;
    readonly TITLE_MAX_LENGTH: 200;
    readonly DESCRIPTION_MAX_LENGTH: 5000;
    readonly MESSAGE_MAX_LENGTH: 1000;
    readonly REVIEW_MIN_LENGTH: 10;
    readonly REVIEW_MAX_LENGTH: 1000;
    readonly DISPUTE_REASON_MIN_LENGTH: 20;
    readonly DISPUTE_REASON_MAX_LENGTH: 2000;
    readonly FILE_UPLOAD_MAX_SIZE_MB: 50;
    readonly ATTACHMENTS_MAX_COUNT: 10;
};
export declare const PII_PATTERNS: {
    readonly email: RegExp;
    readonly phone: RegExp;
    readonly fiscalCode: RegExp;
    readonly iban: RegExp;
    readonly url: RegExp;
};
export declare const PII_REPLACEMENT = "[contenuto rimosso]";
export declare const HTTP_STATUS: {
    readonly OK: 200;
    readonly CREATED: 201;
    readonly NO_CONTENT: 204;
    readonly BAD_REQUEST: 400;
    readonly UNAUTHORIZED: 401;
    readonly FORBIDDEN: 403;
    readonly NOT_FOUND: 404;
    readonly CONFLICT: 409;
    readonly UNPROCESSABLE_ENTITY: 422;
    readonly TOO_MANY_REQUESTS: 429;
    readonly INTERNAL_SERVER_ERROR: 500;
    readonly SERVICE_UNAVAILABLE: 503;
};
export declare const ERROR_CODES: {
    readonly AUTH_INVALID_CREDENTIALS: "AUTH_INVALID_CREDENTIALS";
    readonly AUTH_TOKEN_EXPIRED: "AUTH_TOKEN_EXPIRED";
    readonly AUTH_TOKEN_INVALID: "AUTH_TOKEN_INVALID";
    readonly AUTH_REFRESH_TOKEN_INVALID: "AUTH_REFRESH_TOKEN_INVALID";
    readonly AUTH_USER_SUSPENDED: "AUTH_USER_SUSPENDED";
    readonly AUTH_EMAIL_NOT_VERIFIED: "AUTH_EMAIL_NOT_VERIFIED";
    readonly USER_NOT_FOUND: "USER_NOT_FOUND";
    readonly USER_ALREADY_EXISTS: "USER_ALREADY_EXISTS";
    readonly USER_KYC_REQUIRED: "USER_KYC_REQUIRED";
    readonly LISTING_NOT_FOUND: "LISTING_NOT_FOUND";
    readonly LISTING_PII_DETECTED: "LISTING_PII_DETECTED";
    readonly LISTING_EXPIRED: "LISTING_EXPIRED";
    readonly LISTING_NOT_PUBLISHED: "LISTING_NOT_PUBLISHED";
    readonly DEAL_NOT_FOUND: "DEAL_NOT_FOUND";
    readonly DEAL_INVALID_TRANSITION: "DEAL_INVALID_TRANSITION";
    readonly DEAL_NOT_AUTHORIZED: "DEAL_NOT_AUTHORIZED";
    readonly DEAL_ALREADY_EXISTS: "DEAL_ALREADY_EXISTS";
    readonly VAULT_NOT_FOUND: "VAULT_NOT_FOUND";
    readonly VAULT_ACCESS_DENIED: "VAULT_ACCESS_DENIED";
    readonly VAULT_DECRYPTION_FAILED: "VAULT_DECRYPTION_FAILED";
    readonly PAYMENT_FAILED: "PAYMENT_FAILED";
    readonly PAYMENT_INSUFFICIENT_FUNDS: "PAYMENT_INSUFFICIENT_FUNDS";
    readonly ESCROW_NOT_FOUND: "ESCROW_NOT_FOUND";
    readonly DISPUTE_NOT_FOUND: "DISPUTE_NOT_FOUND";
    readonly DISPUTE_ALREADY_OPEN: "DISPUTE_ALREADY_OPEN";
    readonly DISPUTE_NOT_AUTHORIZED: "DISPUTE_NOT_AUTHORIZED";
    readonly VALIDATION_ERROR: "VALIDATION_ERROR";
    readonly RATE_LIMIT_EXCEEDED: "RATE_LIMIT_EXCEEDED";
    readonly INTERNAL_ERROR: "INTERNAL_ERROR";
    readonly SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE";
  readonly RESOURCE_NOT_FOUND: "RESOURCE_NOT_FOUND";
};
//# sourceMappingURL=index.d.ts.map