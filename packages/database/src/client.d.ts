import { PrismaClient } from '@prisma/client';
export declare const prisma: PrismaClient<{
    log: ("error" | "warn" | "query")[];
}, never, import("@prisma/client/runtime/library").DefaultArgs>;
export { PrismaClient };
export type PrismaTransaction = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];
export declare function disconnectDatabase(): Promise<void>;
export declare function testConnection(): Promise<boolean>;
//# sourceMappingURL=client.d.ts.map