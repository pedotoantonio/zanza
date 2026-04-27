import {
  Controller,
  Get,
  Post,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SearchService, SearchFilters, SearchResult } from './search.service';
import { Public, Roles } from '../../common/decorators';
import { RoleType } from '@zanza/database';

@ApiTags('search')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('listings')
  @Public()
  @ApiOperation({ summary: 'Search listings' })
  @ApiQuery({ name: 'q', required: false, description: 'Search query' })
  @ApiQuery({ name: 'vertical', required: false })
  @ApiQuery({ name: 'priceMin', required: false, type: Number })
  @ApiQuery({ name: 'priceMax', required: false, type: Number })
  @ApiQuery({ name: 'propertyType', required: false })
  @ApiQuery({ name: 'rooms', required: false, type: Number })
  @ApiQuery({ name: 'areaMacro', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async searchListings(
    @Query('q') query?: string,
    @Query('vertical') verticalCode?: string,
    @Query('priceMin') priceMin?: string,
    @Query('priceMax') priceMax?: string,
    @Query('propertyType') propertyType?: string,
    @Query('rooms') rooms?: string,
    @Query('areaMacro') areaMacro?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ): Promise<SearchResult> {
    const filters: SearchFilters = {
      verticalCode,
      priceMin: priceMin ? parseFloat(priceMin) : undefined,
      priceMax: priceMax ? parseFloat(priceMax) : undefined,
      propertyType,
      rooms: rooms ? parseInt(rooms, 10) : undefined,
      areaMacro,
    };

    return this.searchService.searchListings(
      query || '',
      filters,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  @Get('suggestions')
  @Public()
  @ApiOperation({ summary: 'Get search suggestions' })
  @ApiQuery({ name: 'q', required: true })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getSuggestions(
    @Query('q') query: string,
    @Query('limit') limit?: string,
  ): Promise<{ suggestions: string[] }> {
    const suggestions = await this.searchService.getSuggestions(
      query,
      limit ? parseInt(limit, 10) : 5,
    );
    return { suggestions };
  }

  @Get('facets')
  @Public()
  @ApiOperation({ summary: 'Get available filter facets' })
  async getFacets(): Promise<Record<string, string[]>> {
    return this.searchService.getFacets();
  }

  @Post('reindex')
  @ApiBearerAuth()
  @Roles(RoleType.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reindex all listings (admin only)' })
  async reindexAll(): Promise<{ indexed: number }> {
    return this.searchService.reindexAll();
  }
}
