import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { CurrentUser, Public, ApiPagination } from '@/common/decorators';
import { JwtAuthGuard } from '@/common/guards';
import type { JwtPayload } from '@zanza/shared';
import { ListingsService } from './listings.service';
import {
  CreateListingDto,
  UpdateListingDto,
  SearchListingsDto,
  RealEstateDetailsDto,
  ListingResponse,
} from './dto/listings.dto';

@ApiTags('Listings')
@Controller('listings')
export class ListingsController {
  constructor(private readonly listingsService: ListingsService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all published listings' })
  @ApiPagination()
  @ApiResponse({ status: 200, description: 'Paginated listings' })
  async findAll(@Query() dto: SearchListingsDto) {
    return this.listingsService.search(dto);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new listing' })
  @ApiResponse({ status: 201, description: 'Listing created', type: ListingResponse })
  @ApiResponse({ status: 400, description: 'Validation error or PII detected' })
  async create(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateListingDto & { realEstateDetails?: RealEstateDetailsDto },
  ): Promise<ListingResponse> {
    const { realEstateDetails, ...listingDto } = dto;
    return this.listingsService.create(user.sub, listingDto, realEstateDetails);
  }

  @Get('search')
  @Public()
  @ApiOperation({ summary: 'Search published listings' })
  @ApiPagination()
  @ApiResponse({ status: 200, description: 'Paginated listings' })
  async search(@Query() dto: SearchListingsDto) {
    return this.listingsService.search(dto);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my listings' })
  @ApiPagination()
  @ApiResponse({ status: 200, description: 'Paginated listings' })
  async getMyListings(
    @CurrentUser() user: JwtPayload,
    @Query('status') status?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.listingsService.getMyListings(user.sub, status, { page, limit });
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get listing by ID' })
  @ApiParam({ name: 'id', description: 'Listing ID' })
  @ApiResponse({ status: 200, description: 'Listing details', type: ListingResponse })
  @ApiResponse({ status: 404, description: 'Listing not found' })
  async findById(
    @Param('id') id: string,
    @Query('incrementView') incrementView?: boolean,
  ): Promise<ListingResponse> {
    return this.listingsService.findById(id, incrementView);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a listing (only in DRAFT status)' })
  @ApiParam({ name: 'id', description: 'Listing ID' })
  @ApiResponse({ status: 200, description: 'Listing updated', type: ListingResponse })
  @ApiResponse({ status: 403, description: 'Not authorized' })
  @ApiResponse({ status: 404, description: 'Listing not found' })
  async update(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdateListingDto,
  ): Promise<ListingResponse> {
    return this.listingsService.update(id, user.sub, dto);
  }

  @Post(':id/publish')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Publish a listing (requires vault)' })
  @ApiParam({ name: 'id', description: 'Listing ID' })
  @ApiResponse({ status: 200, description: 'Listing published', type: ListingResponse })
  @ApiResponse({ status: 400, description: 'Listing not in DRAFT status or missing vault' })
  @ApiResponse({ status: 403, description: 'Not authorized' })
  async publish(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<ListingResponse> {
    return this.listingsService.publish(id, user.sub);
  }
}
