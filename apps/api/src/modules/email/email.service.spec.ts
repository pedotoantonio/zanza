import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { EmailService } from './email.service';

describe('EmailService', () => {
  let service: EmailService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmailService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultValue?: string) => {
              const config: Record<string, string | undefined> = {
                SMTP_HOST: undefined, // Not configured - dev mode
                SMTP_PORT: '587',
                SMTP_USER: undefined,
                SMTP_PASS: undefined,
                SMTP_FROM: 'test@zanza.app',
                APP_URL: 'http://localhost:3001',
              };
              return config[key] ?? defaultValue;
            }),
          },
        },
      ],
    }).compile();

    service = module.get<EmailService>(EmailService);
    await service.onModuleInit();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendEmail (dev mode)', () => {
    it('should log email in dev mode and return true', async () => {
      const consoleSpy = jest.spyOn(service['logger'], 'log').mockImplementation();

      const result = await service.sendEmail({
        to: 'test@example.com',
        subject: 'Test Subject',
        html: '<p>Test</p>',
      });

      expect(result).toBe(true);
    });
  });

  describe('sendVerificationEmail', () => {
    it('should generate verification email', async () => {
      const result = await service.sendVerificationEmail('test@example.com', 'test-token');
      expect(result).toBe(true);
    });
  });

  describe('sendPasswordResetEmail', () => {
    it('should generate password reset email', async () => {
      const result = await service.sendPasswordResetEmail('test@example.com', 'test-token');
      expect(result).toBe(true);
    });
  });

  describe('sendWelcomeEmail', () => {
    it('should generate welcome email', async () => {
      const result = await service.sendWelcomeEmail('test@example.com', 'Test User');
      expect(result).toBe(true);
    });
  });

  describe('send2FACodeEmail', () => {
    it('should generate 2FA code email', async () => {
      const result = await service.send2FACodeEmail('test@example.com', '123456');
      expect(result).toBe(true);
    });
  });
});
