import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug'],
  });

  const configService = app.get(ConfigService);
  const port = configService.get<number>('app.port') || 3000;
  const host = configService.get<string>('app.host') || '0.0.0.0';
  const apiPrefix = configService.get<string>('app.apiPrefix') || '/api';
  const env = configService.get<string>('app.env') || 'development';

  app.use(helmet());

  const corsOrigins = configService.get<string[]>('app.corsOrigins') || ['http://localhost:3000'];
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
  });

  app.setGlobalPrefix(apiPrefix);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  if (env !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Zanzà API')
      .setDescription(
        `
## Zanzà - Marketplace dell'informazione di valore

API per la piattaforma Zanzà che permette a Skilled di monetizzare informazioni
vendendo a Scout attraverso divulazione progressiva, escrow e reputazione bilaterale.

### Flusso principale:
1. **Skilled** crea un listing con metadati pubblici
2. **Skilled** aggiunge un vault crittografato con le informazioni sensibili
3. **Skilled** pubblica il listing
4. **Scout** manifesta interesse
5. **Skilled** propone i termini (prezzo)
6. **Scout** accetta e paga in escrow
7. **Scout** accede al vault
8. **Scout** conferma l'esito
9. **Skilled** conferma e riceve il pagamento
10. Entrambi lasciano una recensione

### Autenticazione:
Usa Bearer token JWT nell'header Authorization.
        `,
      )
      .setVersion('1.0.0')
      .setContact('Zanzà Team', 'https://zanza.it', 'support@zanza.it')
      .addBearerAuth()
      .addTag('Health', 'Health check endpoints')
      .addTag('Authentication', 'User registration and login')
      .addTag('Users', 'User profile and reputation')
      .addTag('Listings', 'Listing management and search')
      .addTag('Deals', 'Deal lifecycle management')
      .addTag('Vault', 'Encrypted vault operations')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        tagsSorter: 'alpha',
        operationsSorter: 'alpha',
      },
    });

    logger.log(`Swagger documentation available at http://${host}:${port}/docs`);
  }

  await app.listen(port, host);

  logger.log(`Application running on http://${host}:${port}`);
  logger.log(`Environment: ${env}`);
  logger.log(`API prefix: ${apiPrefix}`);
}

bootstrap();