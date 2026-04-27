import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsObject, IsOptional, IsArray, ValidateNested, IsNumber, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

export class VaultAttachmentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  filename: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  mimeType: string;

  @ApiProperty()
  @IsNumber()
  @IsPositive()
  size: number;
}

export class CreateVaultDto {
  @ApiProperty({ description: 'Listing ID to attach vault to' })
  @IsString()
  @IsNotEmpty()
  listingId: string;

  @ApiProperty({ description: 'Sensitive content to encrypt' })
  @IsObject()
  @IsNotEmpty()
  content: Record<string, unknown>;

  @ApiPropertyOptional({ description: 'Type of content: TEXT, FILE, LINK' })
  @IsOptional()
  @IsString()
  contentType?: string;

  @ApiPropertyOptional({ description: 'Access level: FULL, PARTIAL, PREVIEW' })
  @IsOptional()
  @IsString()
  accessLevel?: string;

  @ApiPropertyOptional({ type: [VaultAttachmentDto], description: 'Attachments metadata' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VaultAttachmentDto)
  attachments?: VaultAttachmentDto[];
}

export class VaultResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  listingId: string;

  @ApiProperty({ description: 'SHA-256 checksum of encrypted content' })
  checksumSha256: string;

  @ApiProperty()
  createdAt: Date;

  @ApiPropertyOptional({ description: 'Decrypted content (only if authorized)' })
  content?: Record<string, unknown>;

  @ApiPropertyOptional({ type: [VaultAttachmentDto] })
  attachments?: VaultAttachmentDto[];
}

export class VaultAccessLogResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  vaultId: string;

  @ApiProperty()
  accessorUserId: string;

  @ApiProperty()
  dealId: string;

  @ApiPropertyOptional({ nullable: true })
  ipAddress?: string | null;

  @ApiProperty()
  accessedAt: Date;

  @ApiPropertyOptional({ type: Object })
  accessor?: { id: string; kycLevel: string };

  @ApiPropertyOptional({ type: Object })
  deal?: { id: string; status: string };
}
