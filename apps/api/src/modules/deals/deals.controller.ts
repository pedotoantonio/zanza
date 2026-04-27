import { Controller, Get, Post, Body, Param, Query, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { CurrentUser, ApiPagination } from '@/common/decorators';
import { JwtAuthGuard } from '@/common/guards';
import type { JwtPayload } from '@zanza/shared';
import { DealsService } from './deals.service';
import {
  ManifestInterestDto,
  ProposeTermsDto,
  AcceptTermsDto,
  RejectDealDto,
  SubmitOutcomeDto,
  ConfirmOutcomeDto,
  DealResponse,
} from './dto/deals.dto';

@ApiTags('Deals')
@Controller('deals')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DealsController {
  constructor(private readonly dealsService: DealsService) {}

  @Post('interest')
  @ApiOperation({ summary: 'Manifest interest in a listing (Scout action)' })
  @ApiResponse({ status: 201, description: 'Interest manifested', type: DealResponse })
  @ApiResponse({ status: 400, description: 'Invalid listing or self-interest' })
  @ApiResponse({ status: 404, description: 'Listing not found' })
  @ApiResponse({ status: 409, description: 'Already has active deal on listing' })
  async manifestInterest(
    @CurrentUser() user: JwtPayload,
    @Body() dto: ManifestInterestDto,
  ): Promise<DealResponse> {
    return this.dealsService.manifestInterest(user.sub, dto);
  }

  @Post('propose-terms')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Propose terms for a deal (Skilled action)' })
  @ApiResponse({ status: 200, description: 'Terms proposed', type: DealResponse })
  @ApiResponse({ status: 400, description: 'Invalid state transition' })
  @ApiResponse({ status: 403, description: 'Not authorized' })
  async proposeTerms(
    @CurrentUser() user: JwtPayload,
    @Body() dto: ProposeTermsDto,
  ): Promise<DealResponse> {
    return this.dealsService.proposeTerms(user.sub, dto);
  }

  @Post('accept-terms')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Accept proposed terms (Scout action)' })
  @ApiResponse({ status: 200, description: 'Terms accepted', type: DealResponse })
  @ApiResponse({ status: 400, description: 'Invalid state transition' })
  @ApiResponse({ status: 403, description: 'Not authorized' })
  async acceptTerms(
    @CurrentUser() user: JwtPayload,
    @Body() dto: AcceptTermsDto,
  ): Promise<DealResponse> {
    return this.dealsService.acceptTerms(user.sub, dto);
  }

  @Post('reject')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reject a deal (either party)' })
  @ApiResponse({ status: 200, description: 'Deal rejected', type: DealResponse })
  @ApiResponse({ status: 400, description: 'Invalid state transition' })
  @ApiResponse({ status: 403, description: 'Not authorized' })
  async reject(@CurrentUser() user: JwtPayload, @Body() dto: RejectDealDto): Promise<DealResponse> {
    return this.dealsService.reject(user.sub, dto);
  }

  @Post('submit-outcome')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit outcome evidence (Scout action)' })
  @ApiResponse({ status: 200, description: 'Outcome submitted', type: DealResponse })
  @ApiResponse({ status: 400, description: 'Invalid state transition' })
  @ApiResponse({ status: 403, description: 'Not authorized' })
  async submitOutcome(
    @CurrentUser() user: JwtPayload,
    @Body() dto: SubmitOutcomeDto,
  ): Promise<DealResponse> {
    return this.dealsService.submitOutcome(user.sub, dto);
  }

  @Post('confirm-outcome')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Confirm or contest outcome (Skilled action)' })
  @ApiResponse({ status: 200, description: 'Outcome confirmed/contested', type: DealResponse })
  @ApiResponse({ status: 400, description: 'Invalid state transition' })
  @ApiResponse({ status: 403, description: 'Not authorized' })
  async confirmOutcome(
    @CurrentUser() user: JwtPayload,
    @Body() dto: ConfirmOutcomeDto,
  ): Promise<DealResponse> {
    return this.dealsService.confirmOutcome(user.sub, dto);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get my deals' })
  @ApiQuery({ name: 'role', required: false, enum: ['scout', 'skilled'] })
  @ApiQuery({ name: 'status', required: false })
  @ApiPagination()
  @ApiResponse({ status: 200, description: 'Paginated deals' })
  async getMyDeals(
    @CurrentUser() user: JwtPayload,
    @Query('role') role?: 'scout' | 'skilled',
    @Query('status') status?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.dealsService.getMyDeals(user.sub, role, status, { page, limit });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get deal by ID' })
  @ApiParam({ name: 'id', description: 'Deal ID' })
  @ApiResponse({ status: 200, description: 'Deal details', type: DealResponse })
  @ApiResponse({ status: 403, description: 'Not authorized' })
  @ApiResponse({ status: 404, description: 'Deal not found' })
  async findById(@Param('id') id: string, @CurrentUser() user: JwtPayload): Promise<DealResponse> {
    return this.dealsService.findById(id, user.sub);
  }
}
