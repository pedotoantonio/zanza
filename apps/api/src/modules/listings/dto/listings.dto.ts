import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsObject, IsNumber, IsOptional, IsEnum, Min } from 'class-validator';

export class CreateListingDto {
  @ApiProperty({ enum: ['REAL_ESTATE', 'VEHICLES', 'RECRUITING', 'CONTACTS', 'COLLECTIBLES'] })
  @IsString()
  @IsNotEmpty()
  verticalCode: string;

  @ApiProperty({ minLength: 5, maxLength: 200 })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ maxLength: 5000 })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Public metadata visible to all' })
  @IsObject()
  @IsNotEmpty()
  publicMetadata: Record<string, unknown>;

  @ApiProperty({ enum: ['FIXED', 'NEGOTIABLE', 'AUCTION'] })
  @IsString()
  @IsNotEmpty()
  priceMode: string;

  @ApiProperty({ minimum: 0 })
  @IsNumber()
  @Min(0)
  priceValue: number;

  @ApiPropertyOptional({ example: '2024-12-31T23:59:59Z' })
  @IsOptional()
  @IsString()
  expiresAt?: string;
}

export class UpdateListingDto {
  @ApiPropertyOptional({ minLength: 5, maxLength: 200 })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ maxLength: 5000 })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  publicMetadata?: Record<string, unknown>;

  @ApiPropertyOptional({ enum: ['FIXED', 'NEGOTIABLE', 'AUCTION'] })
  @IsOptional()
  @IsString()
  priceMode?: string;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @IsNumber()
  priceValue?: number;
}

export class RealEstateDetailsDto {
  @ApiProperty({ description: 'Macro area (city, zone)' })
  areaMacro: string;

  @ApiPropertyOptional({ description: 'Detail area (neighborhood)' })
  areaDetail?: string;

  @ApiProperty({ description: 'Area in square meters' })
  areaSqm: number;

  @ApiProperty({ description: 'Number of rooms' })
  rooms: number;

  @ApiProperty({ description: 'Number of bathrooms' })
  bathrooms: number;

  @ApiPropertyOptional()
  floor?: number;

  @ApiPropertyOptional()
  totalFloors?: number;

  @ApiPropertyOptional()
  yearBuilt?: number;

  @ApiPropertyOptional({ enum: ['A4', 'A3', 'A2', 'A1', 'B', 'C', 'D', 'E', 'F', 'G'] })
  energyClass?: string;

  @ApiProperty({ enum: ['APARTMENT', 'HOUSE', 'VILLA', 'COMMERCIAL', 'LAND', 'OTHER'] })
  propertyType: string;

  @ApiPropertyOptional({ enum: ['NEW', 'EXCELLENT', 'GOOD', 'TO_RENOVATE', 'TO_BUILD'] })
  condition?: string;

  @ApiPropertyOptional()
  hasGarage?: boolean;

  @ApiPropertyOptional()
  hasGarden?: boolean;

  @ApiPropertyOptional()
  hasTerrace?: boolean;

  @ApiPropertyOptional()
  hasElevator?: boolean;

  @ApiPropertyOptional()
  heating?: string;

  @ApiPropertyOptional()
  exposure?: string;

  @ApiPropertyOptional({ description: 'Latitude for geo search' })
  latitude?: number;

  @ApiPropertyOptional({ description: 'Longitude for geo search' })
  longitude?: number;
}

export class SearchListingsDto {
  @ApiPropertyOptional({ description: 'Full-text search query' })
  q?: string;

  @ApiPropertyOptional({ enum: ['REAL_ESTATE', 'VEHICLES', 'RECRUITING', 'CONTACTS', 'COLLECTIBLES'] })
  verticalCode?: string;

  @ApiPropertyOptional()
  priceMin?: number;

  @ApiPropertyOptional()
  priceMax?: number;

  @ApiPropertyOptional({ enum: ['PUBLISHED'] })
  status?: string;

  // Real estate specific
  @ApiPropertyOptional()
  areaMacro?: string;

  @ApiPropertyOptional()
  areaSqmMin?: number;

  @ApiPropertyOptional()
  areaSqmMax?: number;

  @ApiPropertyOptional()
  roomsMin?: number;

  @ApiPropertyOptional()
  roomsMax?: number;

  @ApiPropertyOptional({ enum: ['APARTMENT', 'HOUSE', 'VILLA', 'COMMERCIAL', 'LAND', 'OTHER'] })
  propertyType?: string;

  // Geo search
  @ApiPropertyOptional()
  lat?: number;

  @ApiPropertyOptional()
  lng?: number;

  @ApiPropertyOptional({ description: 'Search radius in km' })
  radiusKm?: number;

  // Pagination
  @ApiPropertyOptional({ default: 1 })
  page?: number;

  @ApiPropertyOptional({ default: 20 })
  limit?: number;

  @ApiPropertyOptional()
  sortBy?: string;

  @ApiPropertyOptional({ enum: ['asc', 'desc'] })
  sortOrder?: string;
}

export class ListingResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  verticalCode: string;

  @ApiProperty()
  skilledUserId: string;

  @ApiProperty()
  title: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty()
  publicMetadata: Record<string, unknown>;

  @ApiProperty({ enum: ['FIXED', 'NEGOTIABLE', 'AUCTION'] })
  priceMode: string;

  @ApiProperty()
  priceValue: number;

  @ApiProperty()
  currency: string;

  @ApiProperty({ enum: ['DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'SUSPENDED', 'EXPIRED', 'SOLD'] })
  status: string;

  @ApiProperty()
  viewCount: number;

  @ApiProperty()
  interestCount: number;

  @ApiPropertyOptional()
  expiresAt?: Date;

  @ApiPropertyOptional()
  publishedAt?: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiPropertyOptional({ type: RealEstateDetailsDto })
  realEstateDetails?: RealEstateDetailsDto;

  @ApiPropertyOptional()
  hasVault?: boolean;
}
