import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { prisma } from '@zanza/database';
import { ERROR_CODES, vaultPayloadSchema } from '@zanza/shared';
import type { CreateVaultDto, VaultResponse, VaultAccessLogResponse } from './dto/vault.dto';

// Response type for vault creation (without decrypted content)
interface VaultCreateResponse {
  id: string;
  listingId: string;
  checksumSha256: string;
  createdAt: Date;
}

@Injectable()
export class VaultService {
  private readonly logger = new Logger(VaultService.name);
  private readonly algorithm = 'aes-256-gcm';
  private readonly keyLength = 32;
  private readonly ivLength = 16;
  private readonly authTagLength = 16;

  constructor(private configService: ConfigService) {}

  /**
   * Create encrypted vault for a listing
   */
  async create(userId: string, dto: CreateVaultDto): Promise<VaultCreateResponse> {
    // Validate payload
    const validated = vaultPayloadSchema.parse({
      content: dto.content,
      attachments: dto.attachments,
    });

    // Verify listing exists and belongs to user
    const listing = await prisma.listing.findUnique({
      where: { id: dto.listingId },
      include: { vault: true },
    });

    if (!listing) {
      throw new NotFoundException({
        code: ERROR_CODES.LISTING_NOT_FOUND,
        message: 'Listing not found',
      });
    }

    if (listing.skilledUserId !== userId) {
      throw new ForbiddenException({
        code: ERROR_CODES.VAULT_ACCESS_DENIED,
        message: 'Not authorized to create vault for this listing',
      });
    }

    if (listing.vault) {
      throw new BadRequestException({
        code: ERROR_CODES.VALIDATION_ERROR,
        message: 'Listing already has a vault',
      });
    }

    // Generate a random DEK (Data Encryption Key) for envelope encryption
    const dek = crypto.randomBytes(this.keyLength);

    // Encrypt the content with DEK
    const payload = JSON.stringify(validated);
    const encrypted = this.encryptWithKey(payload, dek);

    // Encrypt the DEK with master key
    const encryptedDek = this.encryptDek(dek);

    // Calculate checksum of encrypted data
    const checksum = crypto.createHash('sha256').update(encrypted.combined).digest('hex');

    // Create vault record
    const vault = await prisma.vault.create({
      data: {
        listingId: dto.listingId,
        encryptedBlobRef: encrypted.combined.toString('base64'),
        dekEncrypted: encryptedDek,
        checksumSha256: checksum,
      },
    });

    this.logger.log(`Vault created: ${vault.id} for listing ${dto.listingId}`);

    return {
      id: vault.id,
      listingId: vault.listingId,
      checksumSha256: vault.checksumSha256,
      createdAt: vault.createdAt,
    };
  }

  /**
   * Access vault content (only for authorized users with valid deal)
   */
  async access(vaultId: string, userId: string, dealId: string, ipAddress?: string): Promise<VaultResponse> {
    // Get vault
    const vault = await prisma.vault.findUnique({
      where: { id: vaultId },
      include: {
        listing: {
          select: {
            id: true,
            skilledUserId: true,
          },
        },
      },
    });

    if (!vault) {
      throw new NotFoundException({
        code: ERROR_CODES.VAULT_NOT_FOUND,
        message: 'Vault not found',
      });
    }

    // Verify user has access via a valid deal
    const deal = await prisma.deal.findFirst({
      where: {
        id: dealId,
        listingId: vault.listingId,
        scoutUserId: userId,
        status: {
          in: ['ESCROWED', 'OUTCOME_PENDING', 'OUTCOME_CONFIRMED', 'COMPLETED'],
        },
      },
    });

    // Also allow the skilled user (owner) to access
    const isOwner = vault.listing.skilledUserId === userId;

    if (!deal && !isOwner) {
      throw new ForbiddenException({
        code: ERROR_CODES.VAULT_ACCESS_DENIED,
        message: 'Not authorized to access this vault',
      });
    }

    // Decrypt content using envelope encryption
    try {
      // First decrypt the DEK using master key
      const dek = this.decryptDek(vault.dekEncrypted);

      // Then decrypt the content using the DEK
      const encryptedBuffer = Buffer.from(vault.encryptedBlobRef, 'base64');
      const decrypted = this.decryptWithKey(encryptedBuffer, dek);
      const content = JSON.parse(decrypted);

      // Log access (only for scout access, not owner)
      if (!isOwner && deal) {
        await prisma.vaultAccessLog.create({
          data: {
            vaultId: vault.id,
            accessorUserId: userId,
            dealId: deal.id,
            ipAddress,
          },
        });

        this.logger.log(`Vault accessed: ${vault.id} by user ${userId} via deal ${deal.id}`);
      }

      return {
        id: vault.id,
        listingId: vault.listingId,
        checksumSha256: vault.checksumSha256,
        createdAt: vault.createdAt,
        content: content.content,
        attachments: content.attachments,
      };
    } catch (error) {
      this.logger.error(`Vault decryption failed: ${vault.id}`, error);
      throw new BadRequestException({
        code: ERROR_CODES.VAULT_DECRYPTION_FAILED,
        message: 'Failed to decrypt vault content',
      });
    }
  }

  /**
   * Get vault access logs (for listing owner)
   */
  async getAccessLogs(listingId: string, userId: string): Promise<VaultAccessLogResponse[]> {
    // Verify ownership
    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
      include: { vault: true },
    });

    if (!listing) {
      throw new NotFoundException({
        code: ERROR_CODES.LISTING_NOT_FOUND,
        message: 'Listing not found',
      });
    }

    if (listing.skilledUserId !== userId) {
      throw new ForbiddenException({
        code: ERROR_CODES.VAULT_ACCESS_DENIED,
        message: 'Not authorized to view access logs',
      });
    }

    if (!listing.vault) {
      return [];
    }

    const logs = await prisma.vaultAccessLog.findMany({
      where: { vaultId: listing.vault.id },
      include: {
        accessor: {
          select: {
            id: true,
            kycLevel: true,
          },
        },
        deal: {
          select: {
            id: true,
            status: true,
          },
        },
      },
      orderBy: { accessedAt: 'desc' },
    });

    return logs;
  }

  /**
   * Encrypt data using AES-256-GCM with a specific key
   */
  private encryptWithKey(plaintext: string, key: Buffer): { combined: Buffer } {
    const iv = crypto.randomBytes(this.ivLength);
    const cipher = crypto.createCipheriv(this.algorithm, key, iv, {
      authTagLength: this.authTagLength,
    });

    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();

    // Combine: iv (16 bytes) + authTag (16 bytes) + encrypted data
    const combined = Buffer.concat([iv, authTag, encrypted]);

    return { combined };
  }

  /**
   * Encrypt DEK with master key
   */
  private encryptDek(dek: Buffer): string {
    const masterKey = this.getMasterKey();
    const encrypted = this.encryptWithKey(dek.toString('base64'), masterKey);
    return encrypted.combined.toString('base64');
  }

  /**
   * Decrypt DEK with master key
   */
  private decryptDek(encryptedDek: string): Buffer {
    const masterKey = this.getMasterKey();
    const combined = Buffer.from(encryptedDek, 'base64');
    const decrypted = this.decryptWithKey(combined, masterKey);
    return Buffer.from(decrypted, 'base64');
  }

  /**
   * Decrypt data using AES-256-GCM with a specific key
   */
  private decryptWithKey(combined: Buffer, key: Buffer): string {
    const iv = combined.subarray(0, this.ivLength);
    const authTag = combined.subarray(this.ivLength, this.ivLength + this.authTagLength);
    const encrypted = combined.subarray(this.ivLength + this.authTagLength);

    const decipher = crypto.createDecipheriv(this.algorithm, key, iv, {
      authTagLength: this.authTagLength,
    });
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);

    return decrypted.toString('utf8');
  }

  /**
   * Get master encryption key from configuration
   */
  private getMasterKey(): Buffer {
    const keyString = this.configService.get<string>('vault.masterKey');
    if (!keyString || keyString.length < 32) {
      throw new Error('VAULT_MASTER_KEY must be at least 32 characters');
    }
    // Use SHA-256 to derive a consistent 32-byte key
    return crypto.createHash('sha256').update(keyString).digest();
  }
}
