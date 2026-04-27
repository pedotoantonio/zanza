"use strict";
// @zanza/shared - Constants
// Application-wide constants
Object.defineProperty(exports, "__esModule", { value: true });
exports.ERROR_CODES = exports.HTTP_STATUS = exports.PII_REPLACEMENT = exports.PII_PATTERNS = exports.LIMITS = exports.DEAL_EXPIRY_HOURS = exports.LISTING_EXPIRY_DAYS_DEFAULT = exports.ESCROW_HOLD_DAYS_MAX = exports.ESCROW_HOLD_DAYS_DEFAULT = exports.PLATFORM_FEE_PERCENT = exports.KYC_LEVELS = exports.VERTICALS = exports.ROLE_HIERARCHY = exports.USER_ROLES = exports.LISTING_STATES = exports.DEAL_TRANSITIONS = exports.DEAL_STATES = exports.COLORS = exports.APP_TAGLINE_IT = exports.APP_TAGLINE = exports.APP_NAME = void 0;
// ============================================
// Branding
// ============================================
exports.APP_NAME = 'Zanzà';
exports.APP_TAGLINE = 'Knowledge has value';
exports.APP_TAGLINE_IT = 'La conoscenza ha valore';
// ============================================
// Colors (Design System)
// ============================================
exports.COLORS = {
    primary: {
        50: '#FFF7ED',
        100: '#FFEDD5',
        200: '#FED7AA',
        300: '#FDBA74',
        400: '#FB923C',
        500: '#F97316', // main
        600: '#EA580C',
        700: '#C2410C',
        800: '#9A3412',
        900: '#7C2D12',
        950: '#431407',
    },
    secondary: {
        50: '#F8FAFC',
        100: '#F1F5F9',
        200: '#E2E8F0',
        300: '#CBD5E1',
        400: '#94A3B8',
        500: '#64748B', // main
        600: '#475569',
        700: '#334155',
        800: '#1E293B',
        900: '#0F172A',
        950: '#020617',
    },
    success: {
        50: '#F0FDF4',
        500: '#22C55E',
        700: '#15803D',
    },
    warning: {
        50: '#FFFBEB',
        500: '#F59E0B',
        700: '#B45309',
    },
    error: {
        50: '#FEF2F2',
        500: '#EF4444',
        700: '#B91C1C',
    },
    trust: {
        50: '#F0F9FF',
        500: '#0EA5E9',
        700: '#0369A1',
    },
};
// ============================================
// Deal States
// ============================================
exports.DEAL_STATES = {
    INTEREST_MANIFESTED: 'INTEREST_MANIFESTED',
    TERMS_PROPOSED: 'TERMS_PROPOSED',
    TERMS_ACCEPTED: 'TERMS_ACCEPTED',
    CONTRACT_PENDING: 'CONTRACT_PENDING',
    CONTRACT_SIGNED: 'CONTRACT_SIGNED',
    ESCROWED: 'ESCROWED',
    OUTCOME_PENDING: 'OUTCOME_PENDING',
    OUTCOME_CONFIRMED: 'OUTCOME_CONFIRMED',
    COMPLETED: 'COMPLETED',
    DISPUTED: 'DISPUTED',
    REFUNDED: 'REFUNDED',
    REJECTED: 'REJECTED',
    EXPIRED: 'EXPIRED',
};
// State machine transitions
exports.DEAL_TRANSITIONS = {
    INTEREST_MANIFESTED: ['TERMS_PROPOSED', 'REJECTED', 'EXPIRED'],
    TERMS_PROPOSED: ['TERMS_ACCEPTED', 'TERMS_PROPOSED', 'REJECTED', 'EXPIRED'],
    TERMS_ACCEPTED: ['CONTRACT_PENDING', 'REJECTED', 'EXPIRED'],
    CONTRACT_PENDING: ['CONTRACT_SIGNED', 'REJECTED', 'EXPIRED'],
    CONTRACT_SIGNED: ['ESCROWED', 'REJECTED', 'EXPIRED'],
    ESCROWED: ['OUTCOME_PENDING', 'DISPUTED', 'EXPIRED'],
    OUTCOME_PENDING: ['OUTCOME_CONFIRMED', 'DISPUTED'],
    OUTCOME_CONFIRMED: ['COMPLETED'],
    DISPUTED: ['REFUNDED', 'COMPLETED'],
    COMPLETED: [], // Terminal state
    REFUNDED: [], // Terminal state
    REJECTED: [], // Terminal state
    EXPIRED: [], // Terminal state
};
// ============================================
// Listing States
// ============================================
exports.LISTING_STATES = {
    DRAFT: 'DRAFT',
    PENDING_REVIEW: 'PENDING_REVIEW',
    PUBLISHED: 'PUBLISHED',
    SUSPENDED: 'SUSPENDED',
    EXPIRED: 'EXPIRED',
    SOLD: 'SOLD',
};
// ============================================
// User Roles
// ============================================
exports.USER_ROLES = {
    VISITOR: 'VISITOR',
    SKILLED: 'SKILLED',
    SCOUT: 'SCOUT',
    SCOUT_PRO: 'SCOUT_PRO',
    MODERATOR: 'MODERATOR',
    ADMIN: 'ADMIN',
};
exports.ROLE_HIERARCHY = {
    VISITOR: 0,
    SCOUT: 1,
    SCOUT_PRO: 2,
    SKILLED: 2,
    MODERATOR: 3,
    ADMIN: 4,
};
// ============================================
// Verticals
// ============================================
exports.VERTICALS = {
    REAL_ESTATE: {
        code: 'REAL_ESTATE',
        name: 'Immobiliare',
        nameEn: 'Real Estate',
        description: 'Segnalazioni di opportunità immobiliari residenziali',
        enabled: true,
    },
    VEHICLES: {
        code: 'VEHICLES',
        name: 'Veicoli Rari',
        nameEn: 'Rare Vehicles',
        description: 'Auto e moto da collezione, veicoli storici',
        enabled: false,
    },
    RECRUITING: {
        code: 'RECRUITING',
        name: 'Recruiting',
        nameEn: 'Recruiting',
        description: 'Contatti e opportunità professionali',
        enabled: false,
    },
    CONTACTS: {
        code: 'CONTACTS',
        name: 'Contatti Specialistici',
        nameEn: 'Specialist Contacts',
        description: 'Professionisti e fornitori difficili da trovare',
        enabled: false,
    },
    COLLECTIBLES: {
        code: 'COLLECTIBLES',
        name: 'Collezionismo',
        nameEn: 'Collectibles',
        description: 'Arte, antiquariato, oggetti da collezione',
        enabled: false,
    },
};
// ============================================
// KYC Levels
// ============================================
exports.KYC_LEVELS = {
    NONE: 0,
    BASIC: 1, // Email verified
    VERIFIED: 2, // ID document verified
    ENHANCED: 3, // Full verification (address, income)
};
// ============================================
// Platform Settings
// ============================================
exports.PLATFORM_FEE_PERCENT = 10;
exports.ESCROW_HOLD_DAYS_DEFAULT = 30;
exports.ESCROW_HOLD_DAYS_MAX = 90;
exports.LISTING_EXPIRY_DAYS_DEFAULT = 90;
exports.DEAL_EXPIRY_HOURS = 72;
// ============================================
// Validation Limits
// ============================================
exports.LIMITS = {
    PASSWORD_MIN_LENGTH: 8,
    PASSWORD_MAX_LENGTH: 128,
    TITLE_MIN_LENGTH: 5,
    TITLE_MAX_LENGTH: 200,
    DESCRIPTION_MAX_LENGTH: 5000,
    MESSAGE_MAX_LENGTH: 1000,
    REVIEW_MIN_LENGTH: 10,
    REVIEW_MAX_LENGTH: 1000,
    DISPUTE_REASON_MIN_LENGTH: 20,
    DISPUTE_REASON_MAX_LENGTH: 2000,
    FILE_UPLOAD_MAX_SIZE_MB: 50,
    ATTACHMENTS_MAX_COUNT: 10,
};
// ============================================
// Anti-PII Patterns
// ============================================
// Regex patterns to detect personal information in public fields
exports.PII_PATTERNS = {
    email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    phone: /(\+?\d{1,4}[\s.-]?)?(\(?\d{1,4}\)?[\s.-]?)?\d{2,4}[\s.-]?\d{2,4}[\s.-]?\d{2,4}/g,
    fiscalCode: /[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]/gi, // Italian fiscal code
    iban: /[A-Z]{2}\d{2}[A-Z0-9]{11,30}/gi,
    url: /https?:\/\/[^\s]+/gi,
};
exports.PII_REPLACEMENT = '[contenuto rimosso]';
// ============================================
// HTTP Status Codes
// ============================================
exports.HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    TOO_MANY_REQUESTS: 429,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503,
};
// ============================================
// Error Codes
// ============================================
exports.ERROR_CODES = {
    // Auth errors
    AUTH_INVALID_CREDENTIALS: 'AUTH_INVALID_CREDENTIALS',
    AUTH_TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
    AUTH_TOKEN_INVALID: 'AUTH_TOKEN_INVALID',
    AUTH_REFRESH_TOKEN_INVALID: 'AUTH_REFRESH_TOKEN_INVALID',
    AUTH_USER_SUSPENDED: 'AUTH_USER_SUSPENDED',
    AUTH_EMAIL_NOT_VERIFIED: 'AUTH_EMAIL_NOT_VERIFIED',
    // User errors
    USER_NOT_FOUND: 'USER_NOT_FOUND',
    USER_ALREADY_EXISTS: 'USER_ALREADY_EXISTS',
    USER_KYC_REQUIRED: 'USER_KYC_REQUIRED',
    // Listing errors
    LISTING_NOT_FOUND: 'LISTING_NOT_FOUND',
    LISTING_PII_DETECTED: 'LISTING_PII_DETECTED',
    LISTING_EXPIRED: 'LISTING_EXPIRED',
    LISTING_NOT_PUBLISHED: 'LISTING_NOT_PUBLISHED',
    // Deal errors
    DEAL_NOT_FOUND: 'DEAL_NOT_FOUND',
    DEAL_INVALID_TRANSITION: 'DEAL_INVALID_TRANSITION',
    DEAL_NOT_AUTHORIZED: 'DEAL_NOT_AUTHORIZED',
    DEAL_ALREADY_EXISTS: 'DEAL_ALREADY_EXISTS',
    // Vault errors
    VAULT_NOT_FOUND: 'VAULT_NOT_FOUND',
    VAULT_ACCESS_DENIED: 'VAULT_ACCESS_DENIED',
    VAULT_DECRYPTION_FAILED: 'VAULT_DECRYPTION_FAILED',
    // Payment errors
    PAYMENT_FAILED: 'PAYMENT_FAILED',
    PAYMENT_INSUFFICIENT_FUNDS: 'PAYMENT_INSUFFICIENT_FUNDS',
    ESCROW_NOT_FOUND: 'ESCROW_NOT_FOUND',
    // Dispute errors
    DISPUTE_NOT_FOUND: 'DISPUTE_NOT_FOUND',
    DISPUTE_ALREADY_OPEN: 'DISPUTE_ALREADY_OPEN',
    DISPUTE_NOT_AUTHORIZED: 'DISPUTE_NOT_AUTHORIZED',
    // Generic errors
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
    INTERNAL_ERROR: 'INTERNAL_ERROR',
    SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
};
//# sourceMappingURL=index.js.map