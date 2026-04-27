import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { prisma } from '@zanza/database';

@Injectable()
export class HealthService {
  constructor(private configService: ConfigService) {}

  check() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: this.configService.get('app.name'),
      version: this.configService.get('app.version'),
      environment: this.configService.get('app.env'),
    };
  }

  async checkReadiness() {
    const checks: Record<string, { status: string; latency?: number; error?: string }> = {};

    // Check database
    const dbStart = Date.now();
    try {
      await prisma.$queryRaw`SELECT 1`;
      checks.database = { status: 'ok', latency: Date.now() - dbStart };
    } catch (error) {
      checks.database = { status: 'error', error: (error as Error).message };
    }

    // Check if any critical service is down
    const hasFailure = Object.values(checks).some((c) => c.status === 'error');

    if (hasFailure) {
      throw new ServiceUnavailableException({
        status: 'unhealthy',
        checks,
        timestamp: new Date().toISOString(),
      });
    }

    return {
      status: 'healthy',
      checks,
      timestamp: new Date().toISOString(),
    };
  }
}
