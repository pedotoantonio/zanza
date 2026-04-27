"use strict";
// Prisma client singleton
// Prevents multiple instances in development with hot reloading
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaClient = exports.prisma = void 0;
exports.disconnectDatabase = disconnectDatabase;
exports.testConnection = testConnection;
const client_1 = require("@prisma/client");
Object.defineProperty(exports, "PrismaClient", { enumerable: true, get: function () { return client_1.PrismaClient; } });
// Extend PrismaClient with custom methods if needed
const prismaClientSingleton = () => {
    return new client_1.PrismaClient({
        log: process.env.NODE_ENV === 'development'
            ? ['query', 'error', 'warn']
            : ['error'],
    });
};
// Global variable to store the singleton
const globalForPrisma = globalThis;
// Export the singleton instance
exports.prisma = globalForPrisma.prisma ?? prismaClientSingleton();
// Store in global in development to prevent multiple instances
if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = exports.prisma;
}
// Graceful shutdown helper
async function disconnectDatabase() {
    await exports.prisma.$disconnect();
}
// Connection test helper
async function testConnection() {
    try {
        await exports.prisma.$queryRaw `SELECT 1`;
        return true;
    }
    catch {
        return false;
    }
}
//# sourceMappingURL=client.js.map