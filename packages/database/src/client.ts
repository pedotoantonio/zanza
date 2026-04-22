// Prisma client singleton
// Prevents multiple instances in development with hot reloading

import { PrismaClient } from '@prisma/client';

// Extend PrismaClient with custom methods if needed
const prismaClientSingleton = () => {
  return new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
  });
};

// Type for the singleton
type PrismaClientSingleton = ReturnType<typeof prismaClientSingleton>;

// Global variable to store the singleton
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClientSingleton | undefined;
};

// Export the singleton instance
export const prisma = globalForPrisma.prisma ?? prismaClientSingleton();

// Store in global in development to prevent multiple instances
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Export PrismaClient type for use elsewhere
export { PrismaClient };

// Export transaction helper type
export type PrismaTransaction = Parameters<
  Parameters<typeof prisma.$transaction>[0]
>[0];

// Graceful shutdown helper
export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}

// Connection test helper
export async function testConnection(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}
