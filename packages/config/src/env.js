"use strict";
// Environment configuration utilities
Object.defineProperty(exports, "__esModule", { value: true });
exports.getEnv = getEnv;
exports.requireEnv = requireEnv;
exports.getEnvBool = getEnvBool;
exports.getEnvNumber = getEnvNumber;
exports.isProduction = isProduction;
exports.isDevelopment = isDevelopment;
exports.isTest = isTest;
/**
 * Get environment variable with fallback
 */
function getEnv(key, fallback) {
    const value = process.env[key];
    if (value === undefined) {
        if (fallback !== undefined) {
            return fallback;
        }
        throw new Error(`Missing required environment variable: ${key}`);
    }
    return value;
}
/**
 * Get required environment variable (throws if missing)
 */
function requireEnv(key) {
    const value = process.env[key];
    if (value === undefined || value === '') {
        throw new Error(`Missing required environment variable: ${key}`);
    }
    return value;
}
/**
 * Get boolean environment variable
 */
function getEnvBool(key, fallback = false) {
    const value = process.env[key];
    if (value === undefined) {
        return fallback;
    }
    return value.toLowerCase() === 'true' || value === '1';
}
/**
 * Get numeric environment variable
 */
function getEnvNumber(key, fallback) {
    const value = process.env[key];
    if (value === undefined) {
        if (fallback !== undefined) {
            return fallback;
        }
        throw new Error(`Missing required environment variable: ${key}`);
    }
    const parsed = parseInt(value, 10);
    if (isNaN(parsed)) {
        throw new Error(`Environment variable ${key} must be a number`);
    }
    return parsed;
}
/**
 * Check if running in production
 */
function isProduction() {
    return process.env.NODE_ENV === 'production';
}
/**
 * Check if running in development
 */
function isDevelopment() {
    return process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;
}
/**
 * Check if running in test
 */
function isTest() {
    return process.env.NODE_ENV === 'test';
}
//# sourceMappingURL=env.js.map