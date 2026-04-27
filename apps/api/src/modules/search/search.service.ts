import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MeiliSearch, Index, SearchParams, SearchResponse } from 'meilisearch';
import { PrismaService } from '../../common/prisma';
import { Listing, ListingStatus } from '@zanza/database';

export interface SearchableDocument {
  id: string;
  title: string;
  description: string | null;
  verticalCode: string;
  priceValue: number;
  priceMode: string;
  currency: string;
  status: string;
  skilledUserId: string;
  viewCount: number;
  interestCount: number;
  publishedAt: string | null;
  createdAt: string;
  // Real estate specific
  areaMacro?: string;
  areaDetail?: string;
  areaSqm?: number;
  rooms?: number;
  bathrooms?: number;
  propertyType?: string;
  energyClass?: string;
}

export interface SearchFilters {
  verticalCode?: string;
  priceMin?: number;
  priceMax?: number;
  propertyType?: string;
  rooms?: number;
  areaMacro?: string;
}

export interface SearchResult {
  hits: SearchableDocument[];
  totalHits: number;
  processingTimeMs: number;
  query: string;
}

const LISTINGS_INDEX = 'listings';

@Injectable()
export class SearchService implements OnModuleInit {
  private readonly logger = new Logger(SearchService.name);
  private client: MeiliSearch;
  private listingsIndex!: Index<SearchableDocument>;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const host = this.config.get<string>('MEILI_URL', 'http://localhost:7700');
    const apiKey = this.config.get<string>('MEILI_MASTER_KEY', '');

    this.client = new MeiliSearch({
      host,
      apiKey,
    });
  }

  async onModuleInit() {
    try {
      // Create or get the listings index
      await this.client.createIndex(LISTINGS_INDEX, { primaryKey: 'id' });
      this.listingsIndex = this.client.index<SearchableDocument>(LISTINGS_INDEX);

      // Configure searchable and filterable attributes
      await this.listingsIndex.updateSearchableAttributes([
        'title',
        'description',
        'areaMacro',
        'areaDetail',
      ]);

      await this.listingsIndex.updateFilterableAttributes([
        'verticalCode',
        'priceValue',
        'status',
        'propertyType',
        'rooms',
        'bathrooms',
        'areaMacro',
        'energyClass',
      ]);

      await this.listingsIndex.updateSortableAttributes([
        'priceValue',
        'createdAt',
        'publishedAt',
        'viewCount',
        'interestCount',
      ]);

      this.logger.log('Meilisearch initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize Meilisearch', error);
    }
  }

  /**
   * Search listings with full-text and filters
   */
  async searchListings(
    query: string,
    filters: SearchFilters = {},
    page = 1,
    limit = 20,
  ): Promise<SearchResult> {
    const filterArray: string[] = ['status = PUBLISHED'];

    if (filters.verticalCode) {
      filterArray.push(`verticalCode = "${filters.verticalCode}"`);
    }

    if (filters.priceMin !== undefined) {
      filterArray.push(`priceValue >= ${filters.priceMin}`);
    }

    if (filters.priceMax !== undefined) {
      filterArray.push(`priceValue <= ${filters.priceMax}`);
    }

    if (filters.propertyType) {
      filterArray.push(`propertyType = "${filters.propertyType}"`);
    }

    if (filters.rooms !== undefined) {
      filterArray.push(`rooms >= ${filters.rooms}`);
    }

    if (filters.areaMacro) {
      filterArray.push(`areaMacro = "${filters.areaMacro}"`);
    }

    const searchParams: SearchParams = {
      filter: filterArray.join(' AND '),
      limit,
      offset: (page - 1) * limit,
      sort: ['publishedAt:desc'],
    };

    const response: SearchResponse<SearchableDocument> =
      await this.listingsIndex.search(query, searchParams);

    return {
      hits: response.hits,
      totalHits: response.estimatedTotalHits || response.hits.length,
      processingTimeMs: response.processingTimeMs,
      query: response.query,
    };
  }

  /**
   * Index a single listing
   */
  async indexListing(listing: Listing): Promise<void> {
    // Fetch real estate details if available
    const realEstate = await this.prisma.realEstateListing.findUnique({
      where: { listingId: listing.id },
    });

    const document: SearchableDocument = {
      id: listing.id,
      title: listing.title,
      description: listing.description,
      verticalCode: listing.verticalCode,
      priceValue: Number(listing.priceValue),
      priceMode: listing.priceMode,
      currency: listing.currency,
      status: listing.status,
      skilledUserId: listing.skilledUserId,
      viewCount: listing.viewCount,
      interestCount: listing.interestCount,
      publishedAt: listing.publishedAt?.toISOString() ?? null,
      createdAt: listing.createdAt.toISOString(),
      // Real estate fields
      areaMacro: realEstate?.areaMacro,
      areaDetail: realEstate?.areaDetail ?? undefined,
      areaSqm: realEstate ? Number(realEstate.areaSqm) : undefined,
      rooms: realEstate?.rooms,
      bathrooms: realEstate?.bathrooms,
      propertyType: realEstate?.propertyType,
      energyClass: realEstate?.energyClass ?? undefined,
    };

    await this.listingsIndex.addDocuments([document]);
    this.logger.debug(`Indexed listing ${listing.id}`);
  }

  /**
   * Remove a listing from the index
   */
  async removeListing(listingId: string): Promise<void> {
    await this.listingsIndex.deleteDocument(listingId);
    this.logger.debug(`Removed listing ${listingId} from index`);
  }

  /**
   * Reindex all published listings
   */
  async reindexAll(): Promise<{ indexed: number }> {
    const listings = await this.prisma.listing.findMany({
      where: { status: ListingStatus.PUBLISHED },
      include: { realEstateDetails: true },
    });

    const documents: SearchableDocument[] = listings.map((listing) => ({
      id: listing.id,
      title: listing.title,
      description: listing.description,
      verticalCode: listing.verticalCode,
      priceValue: Number(listing.priceValue),
      priceMode: listing.priceMode,
      currency: listing.currency,
      status: listing.status,
      skilledUserId: listing.skilledUserId,
      viewCount: listing.viewCount,
      interestCount: listing.interestCount,
      publishedAt: listing.publishedAt?.toISOString() ?? null,
      createdAt: listing.createdAt.toISOString(),
      areaMacro: listing.realEstateDetails?.areaMacro,
      areaDetail: listing.realEstateDetails?.areaDetail ?? undefined,
      areaSqm: listing.realEstateDetails
        ? Number(listing.realEstateDetails.areaSqm)
        : undefined,
      rooms: listing.realEstateDetails?.rooms,
      bathrooms: listing.realEstateDetails?.bathrooms,
      propertyType: listing.realEstateDetails?.propertyType,
      energyClass: listing.realEstateDetails?.energyClass ?? undefined,
    }));

    // Clear and reindex
    await this.listingsIndex.deleteAllDocuments();
    await this.listingsIndex.addDocuments(documents);

    this.logger.log(`Reindexed ${documents.length} listings`);
    return { indexed: documents.length };
  }

  /**
   * Get search suggestions (autocomplete)
   */
  async getSuggestions(query: string, limit = 5): Promise<string[]> {
    const response = await this.listingsIndex.search(query, {
      limit,
      attributesToRetrieve: ['title'],
    });

    return response.hits.map((hit) => hit.title);
  }

  /**
   * Get facets for filters
   */
  async getFacets(): Promise<Record<string, string[]>> {
    // Get unique values for filter fields
    const [areas, propertyTypes] = await Promise.all([
      this.prisma.realEstateListing.findMany({
        select: { areaMacro: true },
        distinct: ['areaMacro'],
      }),
      this.prisma.realEstateListing.findMany({
        select: { propertyType: true },
        distinct: ['propertyType'],
      }),
    ]);

    return {
      areaMacro: areas.map((a) => a.areaMacro),
      propertyType: propertyTypes.map((p) => p.propertyType),
    };
  }
}
