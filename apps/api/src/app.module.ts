import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';

import { configuration } from './config';
import { GlobalExceptionFilter } from './common/filters';
import { JwtAuthGuard, RolesGuard } from './common/guards';
import { TransformInterceptor, LoggingInterceptor } from './common/interceptors';

// Feature modules
import { HealthModule } from './modules/health';
import { AuthModule } from './modules/auth';
import { UsersModule } from './modules/users';
import { ListingsModule } from './modules/listings';
import { DealsModule } from './modules/deals';
import { VaultModule } from './modules/vault';
import { NotificationsModule } from './modules/notifications';
import { SearchModule } from './modules/search';
import { ChatModule } from './modules/chat';
import { PaymentsModule } from './modules/payments';
import { DisputesModule } from './modules/disputes';
import { EmailModule } from './modules/email';
import { UploadsModule } from './modules/uploads';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      cache: true,
    }),

    // Rate limiting
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000,
        limit: 10,
      },
      {
        name: 'medium',
        ttl: 10000,
        limit: 50,
      },
      {
        name: 'long',
        ttl: 60000,
        limit: 100,
      },
    ]),

    // Core modules
    EmailModule,

    // Feature modules
    HealthModule,
    AuthModule,
    UsersModule,
    ListingsModule,
    DealsModule,
    VaultModule,
    NotificationsModule,
    SearchModule,
    ChatModule,
    PaymentsModule,
    DisputesModule,
    UploadsModule,
  ],
  providers: [
    // Global exception filter
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    // Global response transformer
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
    // Global request logging
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    // Global JWT auth guard
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    // Global roles guard
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    // Global rate limiting
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
