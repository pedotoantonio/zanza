import { Controller, Get, Post, Body, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import { CurrentUser } from '@/common/decorators';
import { JwtAuthGuard } from '@/common/guards';
import type { JwtPayload } from '@zanza/shared';
import { VaultService } from './vault.service';
import { CreateVaultDto, VaultResponse, VaultAccessLogResponse } from './dto/vault.dto';

@ApiTags('Vault')
@Controller('vault')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Throttle({ default: { limit: 20, ttl: 60000 } }) // 20 req/min for vault operations
export class VaultController {
  constructor(private readonly vaultService: VaultService) {}

  @Post()
  @ApiOperation({ summary: 'Create encrypted vault for a listing' })
  @ApiResponse({ status: 201, description: 'Vault created', type: VaultResponse })
  @ApiResponse({ status: 400, description: 'Listing already has vault' })
  @ApiResponse({ status: 403, description: 'Not authorized' })
  @ApiResponse({ status: 404, description: 'Listing not found' })
  async create(@CurrentUser() user: JwtPayload, @Body() dto: CreateVaultDto): Promise<VaultResponse> {
    return this.vaultService.create(user.sub, dto);
  }

  @Get(':id/access')
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // 10 req/min - sensitive operation
  @ApiOperation({ summary: 'Access vault content (requires valid escrowed deal)' })
  @ApiParam({ name: 'id', description: 'Vault ID' })
  @ApiQuery({ name: 'dealId', description: 'Deal ID for access verification' })
  @ApiResponse({ status: 200, description: 'Decrypted vault content', type: VaultResponse })
  @ApiResponse({ status: 403, description: 'Not authorized or invalid deal' })
  @ApiResponse({ status: 404, description: 'Vault not found' })
  async access(
    @Param('id') id: string,
    @Query('dealId') dealId: string,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ): Promise<VaultResponse> {
    const ipAddress = req.ip || req.socket.remoteAddress;
    return this.vaultService.access(id, user.sub, dealId, ipAddress);
  }

  @Get('listing/:listingId/logs')
  @ApiOperation({ summary: 'Get vault access logs (listing owner only)' })
  @ApiParam({ name: 'listingId', description: 'Listing ID' })
  @ApiResponse({ status: 200, description: 'Access logs', type: [VaultAccessLogResponse] })
  @ApiResponse({ status: 403, description: 'Not authorized' })
  @ApiResponse({ status: 404, description: 'Listing not found' })
  async getAccessLogs(
    @Param('listingId') listingId: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<VaultAccessLogResponse[]> {
    return this.vaultService.getAccessLogs(listingId, user.sub);
  }
}
