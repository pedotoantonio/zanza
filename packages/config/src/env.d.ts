/**
 * Get environment variable with fallback
 */
export declare function getEnv(key: string, fallback?: string): string;
/**
 * Get required environment variable (throws if missing)
 */
export declare function requireEnv(key: string): string;
/**
 * Get boolean environment variable
 */
export declare function getEnvBool(key: string, fallback?: boolean): boolean;
/**
 * Get numeric environment variable
 */
export declare function getEnvNumber(key: string, fallback?: number): number;
/**
 * Check if running in production
 */
export declare function isProduction(): boolean;
/**
 * Check if running in development
 */
export declare function isDevelopment(): boolean;
/**
 * Check if running in test
 */
export declare function isTest(): boolean;
//# sourceMappingURL=env.d.ts.map