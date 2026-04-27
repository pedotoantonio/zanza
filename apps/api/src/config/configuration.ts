export default () => ({
  // Application
  app: {
    name: 'Zanzà API',
    version: process.env.npm_package_version || '0.1.0',
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.API_PORT || '3000', 10),
    host: process.env.API_HOST || '0.0.0.0',
    apiPrefix: process.env.API_PREFIX || '/api/v1',
    corsOrigins: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
  },

  // Database
  database: {
    url: process.env.DATABASE_URL,
  },

  // Redis
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD,
  },

  // JWT Authentication
  jwt: {
    secret: process.env.JWT_SECRET,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  // Vault Encryption
  vault: {
    masterKey: process.env.VAULT_MASTER_KEY,
    algorithm: 'aes-256-gcm',
  },

  // MinIO / S3
  storage: {
    endpoint: process.env.MINIO_ENDPOINT || 'localhost',
    port: parseInt(process.env.MINIO_PORT || '9000', 10),
    accessKey: process.env.MINIO_ACCESS_KEY || 'zanza_dev',
    secretKey: process.env.MINIO_SECRET_KEY || 'zanza_dev_secret_key',
    useSSL: process.env.MINIO_USE_SSL === 'true',
    buckets: {
      vault: process.env.MINIO_BUCKET_VAULT || 'zanza-vault',
      documents: process.env.MINIO_BUCKET_DOCUMENTS || 'zanza-documents',
      uploads: process.env.MINIO_BUCKET_UPLOADS || 'zanza-uploads',
    },
  },

  // Meilisearch
  search: {
    host: process.env.MEILISEARCH_HOST || 'http://localhost:7700',
    apiKey: process.env.MEILISEARCH_API_KEY || 'zanza_meilisearch_dev_key',
  },

  // Rate Limiting
  throttle: {
    ttl: parseInt(process.env.THROTTLE_TTL || '60000', 10),
    limit: parseInt(process.env.THROTTLE_LIMIT || '100', 10),
  },

  // Platform Settings
  platform: {
    feePercent: parseInt(process.env.PLATFORM_FEE_PERCENT || '10', 10),
    escrowHoldDaysDefault: parseInt(process.env.ESCROW_HOLD_DAYS_DEFAULT || '30', 10),
    listingExpiryDays: parseInt(process.env.LISTING_EXPIRY_DAYS || '90', 10),
    dealExpiryHours: parseInt(process.env.DEAL_EXPIRY_HOURS || '72', 10),
  },
});
