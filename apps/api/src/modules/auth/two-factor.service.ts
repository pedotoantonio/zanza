import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OTP } from 'otplib';
import * as QRCode from 'qrcode';
import * as crypto from 'crypto';
import { prisma } from '@zanza/database';

export interface TwoFactorSetupResponse {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

@Injectable()
export class TwoFactorService {
  private readonly logger = new Logger(TwoFactorService.name);
  private readonly appName: string;
  private readonly otp: OTP;

  constructor(private readonly configService: ConfigService) {
    this.appName = this.configService.get<string>('APP_NAME', 'Zanza');

    // Create OTP instance with TOTP strategy
    this.otp = new OTP({ strategy: 'totp' });
  }

  /**
   * Generate 2FA setup data (secret, QR code, backup codes)
   */
  async generateSetup(userId: string): Promise<TwoFactorSetupResponse> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, twoFactorEnabled: true },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (user.twoFactorEnabled) {
      throw new BadRequestException('2FA is already enabled');
    }

    // Generate secret
    const secret = this.otp.generateSecret(20);

    // Generate otpauth URL
    const otpauthUrl = this.otp.generateURI({
      secret,
      label: user.email,
      issuer: this.appName,
    });

    // Generate QR code as data URL
    const qrCodeUrl = await QRCode.toDataURL(otpauthUrl);

    // Generate backup codes
    const backupCodes = this.generateBackupCodes();

    return {
      secret,
      qrCodeUrl,
      backupCodes,
    };
  }

  /**
   * Enable 2FA for a user
   */
  async enable(userId: string, secret: string, token: string, backupCodes: string[]): Promise<{ message: string }> {
    // Verify the token
    const result = await this.otp.verify({ token, secret });

    if (!result.valid) {
      throw new BadRequestException('Invalid verification code');
    }

    // Hash backup codes before storing
    const hashedBackupCodes = backupCodes.map((code) =>
      crypto.createHash('sha256').update(code).digest('hex')
    );

    // Update user
    await prisma.user.update({
      where: { id: userId },
      data: {
        twoFactorSecret: this.encryptSecret(secret),
        twoFactorEnabled: true,
        twoFactorBackupCodes: hashedBackupCodes,
      },
    });

    this.logger.log(`2FA enabled for user ${userId}`);
    return { message: '2FA enabled successfully' };
  }

  /**
   * Disable 2FA for a user
   */
  async disable(userId: string, token: string): Promise<{ message: string }> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { twoFactorSecret: true, twoFactorEnabled: true },
    });

    if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
      throw new BadRequestException('2FA is not enabled');
    }

    // Verify the token
    const secret = this.decryptSecret(user.twoFactorSecret);
    const result = await this.otp.verify({ token, secret });

    if (!result.valid) {
      throw new BadRequestException('Invalid verification code');
    }

    // Update user
    await prisma.user.update({
      where: { id: userId },
      data: {
        twoFactorSecret: null,
        twoFactorEnabled: false,
        twoFactorBackupCodes: [],
      },
    });

    this.logger.log(`2FA disabled for user ${userId}`);
    return { message: '2FA disabled successfully' };
  }

  /**
   * Verify a 2FA token
   */
  async verify(userId: string, token: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { twoFactorSecret: true, twoFactorEnabled: true, twoFactorBackupCodes: true },
    });

    if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
      return false;
    }

    // Try regular TOTP first
    const secret = this.decryptSecret(user.twoFactorSecret);
    const result = await this.otp.verify({ token, secret });

    if (result.valid) {
      return true;
    }

    // Try backup codes
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const backupCodeIndex = user.twoFactorBackupCodes.indexOf(hashedToken);

    if (backupCodeIndex !== -1) {
      // Remove used backup code
      const updatedCodes = [...user.twoFactorBackupCodes];
      updatedCodes.splice(backupCodeIndex, 1);

      await prisma.user.update({
        where: { id: userId },
        data: { twoFactorBackupCodes: updatedCodes },
      });

      this.logger.log(`Backup code used for user ${userId}`);
      return true;
    }

    return false;
  }

  /**
   * Check if user has 2FA enabled
   */
  async isEnabled(userId: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { twoFactorEnabled: true },
    });

    return user?.twoFactorEnabled ?? false;
  }

  /**
   * Regenerate backup codes
   */
  async regenerateBackupCodes(userId: string, token: string): Promise<string[]> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { twoFactorSecret: true, twoFactorEnabled: true },
    });

    if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
      throw new BadRequestException('2FA is not enabled');
    }

    // Verify the token
    const secret = this.decryptSecret(user.twoFactorSecret);
    const result = await this.otp.verify({ token, secret });

    if (!result.valid) {
      throw new BadRequestException('Invalid verification code');
    }

    // Generate new backup codes
    const backupCodes = this.generateBackupCodes();
    const hashedBackupCodes = backupCodes.map((code) =>
      crypto.createHash('sha256').update(code).digest('hex')
    );

    await prisma.user.update({
      where: { id: userId },
      data: { twoFactorBackupCodes: hashedBackupCodes },
    });

    this.logger.log(`Backup codes regenerated for user ${userId}`);
    return backupCodes;
  }

  /**
   * Generate random backup codes
   */
  private generateBackupCodes(count = 10): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      // Generate 8-character alphanumeric code
      const code = crypto.randomBytes(4).toString('hex').toUpperCase();
      codes.push(code);
    }
    return codes;
  }

  /**
   * Encrypt secret for storage
   */
  private encryptSecret(secret: string): string {
    const key = this.getEncryptionKey();
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

    let encrypted = cipher.update(secret, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag();

    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  }

  /**
   * Decrypt stored secret
   */
  private decryptSecret(encryptedSecret: string): string {
    const key = this.getEncryptionKey();
    const [ivHex, authTagHex, encrypted] = encryptedSecret.split(':');

    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');

    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }

  /**
   * Get encryption key from config
   */
  private getEncryptionKey(): Buffer {
    const masterKey = this.configService.get<string>('VAULT_MASTER_KEY');
    if (!masterKey) {
      throw new Error('VAULT_MASTER_KEY not configured');
    }
    // Derive a 32-byte key from the master key
    return crypto.createHash('sha256').update(masterKey + '_2fa').digest();
  }
}
