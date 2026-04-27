import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { ListingsService } from './listings.service';

// Mock Prisma
const mockPrisma = {
  listing: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  },
  vertical: {
    findUnique: jest.fn(),
  },
  realEstateListing: {
    create: jest.fn(),
    update: jest.fn(),
  },
};

jest.mock('@zanza/database', () => ({
  prisma: mockPrisma,
}));

describe('ListingsService', () => {
  let service: ListingsService;
  let configService: ConfigService;

  const mockUserId = 'user-123';
  const mockListingId = 'listing-abc';
  const mockVerticalCode = 'REAL_ESTATE';

  const mockVertical = {
    code: mockVerticalCode,
    name: 'Real Estate',
    status: 'ACTIVE',
  };

  const mockListing = {
    id: mockListingId,
    verticalCode: mockVerticalCode,
    skilledUserId: mockUserId,
    title: 'Test Listing',
    description: 'Test description',
    publicMetadata: { location: 'Rome' },
    priceMode: 'FIXED',
    priceValue: 100000,
    currency: 'EUR',
    status: 'DRAFT',
    viewCount: 0,
    interestCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    vertical: mockVertical,
    skilledUser: { id: mockUserId, kycLevel: 'VERIFIED' },
    vault: null,
    realEstateDetails: null,
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ListingsService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config: Record<string, number> = {
                'platform.listingExpiryDays': 90,
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<ListingsService>(ListingsService);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createDto = {
      verticalCode: mockVerticalCode,
      title: 'New Listing',
      description: 'Description',
      publicMetadata: { location: 'Milan' },
      priceMode: 'FIXED' as const,
      priceValue: 50000,
    };

    it('should create a listing successfully', async () => {
      mockPrisma.vertical.findUnique.mockResolvedValue(mockVertical);
      mockPrisma.listing.create.mockResolvedValue(mockListing);

      const result = await service.create(mockUserId, createDto);

      expect(result).toHaveProperty('id');
      expect(mockPrisma.listing.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            skilledUserId: mockUserId,
            title: createDto.title,
          }),
        }),
      );
    });

    it('should throw NotFoundException when vertical not found', async () => {
      mockPrisma.vertical.findUnique.mockResolvedValue(null);

      await expect(service.create(mockUserId, createDto)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when vertical is not active', async () => {
      mockPrisma.vertical.findUnique.mockResolvedValue({ ...mockVertical, status: 'DRAFT' });

      await expect(service.create(mockUserId, createDto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('findById', () => {
    it('should return listing and increment view count for non-owner', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue(mockListing);
      mockPrisma.listing.update.mockResolvedValue({ ...mockListing, viewCount: 1 });

      const result = await service.findById(mockListingId, 'other-user');

      expect(result.id).toBe(mockListingId);
      expect(mockPrisma.listing.update).toHaveBeenCalledWith({
        where: { id: mockListingId },
        data: { viewCount: { increment: 1 } },
      });
    });

    it('should not increment view count for owner', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue(mockListing);

      await service.findById(mockListingId, mockUserId);

      expect(mockPrisma.listing.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when listing not found', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue(null);

      await expect(service.findById('invalid', mockUserId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    const updateDto = {
      title: 'Updated Title',
      priceValue: 75000,
    };

    it('should update listing for owner', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue(mockListing);
      mockPrisma.listing.update.mockResolvedValue({ ...mockListing, ...updateDto });

      const result = await service.update(mockListingId, mockUserId, updateDto);

      expect(result.title).toBe(updateDto.title);
      expect(mockPrisma.listing.update).toHaveBeenCalled();
    });

    it('should throw ForbiddenException when non-owner tries to update', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue(mockListing);

      await expect(service.update(mockListingId, 'other-user', updateDto)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw BadRequestException when updating published listing with restricted fields', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue({ ...mockListing, status: 'PUBLISHED' });

      await expect(
        service.update(mockListingId, mockUserId, { priceValue: 999999 }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('publish', () => {
    it('should publish draft listing with vault', async () => {
      const listingWithVault = { ...mockListing, vault: { id: 'vault-id' } };
      mockPrisma.listing.findUnique.mockResolvedValue(listingWithVault);
      mockPrisma.listing.update.mockResolvedValue({
        ...listingWithVault,
        status: 'PUBLISHED',
        publishedAt: new Date(),
      });

      const result = await service.publish(mockListingId, mockUserId);

      expect(result.status).toBe('PUBLISHED');
    });

    it('should throw ForbiddenException when non-owner tries to publish', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue(mockListing);

      await expect(service.publish(mockListingId, 'other-user')).rejects.toThrow(ForbiddenException);
    });

    it('should throw BadRequestException when listing has no vault', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue(mockListing); // vault: null

      await expect(service.publish(mockListingId, mockUserId)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when listing is not in draft status', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue({
        ...mockListing,
        status: 'PUBLISHED',
        vault: { id: 'vault-id' },
      });

      await expect(service.publish(mockListingId, mockUserId)).rejects.toThrow(BadRequestException);
    });
  });

  describe('delete', () => {
    it('should soft delete draft listing', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue(mockListing);
      mockPrisma.listing.update.mockResolvedValue({ ...mockListing, status: 'EXPIRED' });

      await service.delete(mockListingId, mockUserId);

      expect(mockPrisma.listing.update).toHaveBeenCalledWith({
        where: { id: mockListingId },
        data: { status: 'EXPIRED' },
      });
    });

    it('should throw ForbiddenException when non-owner tries to delete', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue(mockListing);

      await expect(service.delete(mockListingId, 'other-user')).rejects.toThrow(ForbiddenException);
    });

    it('should throw BadRequestException when listing has active deals', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue({
        ...mockListing,
        deals: [{ id: 'deal-1', status: 'ESCROWED' }],
      });

      await expect(service.delete(mockListingId, mockUserId)).rejects.toThrow(BadRequestException);
    });
  });

  describe('search', () => {
    it('should return paginated search results', async () => {
      mockPrisma.listing.findMany.mockResolvedValue([mockListing]);
      mockPrisma.listing.count.mockResolvedValue(1);

      const result = await service.search({ verticalCode: mockVerticalCode });

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });

    it('should filter by price range', async () => {
      mockPrisma.listing.findMany.mockResolvedValue([mockListing]);
      mockPrisma.listing.count.mockResolvedValue(1);

      await service.search({
        verticalCode: mockVerticalCode,
        priceMin: 50000,
        priceMax: 150000,
      });

      expect(mockPrisma.listing.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            priceValue: { gte: 50000, lte: 150000 },
          }),
        }),
      );
    });

    it('should only return published listings', async () => {
      mockPrisma.listing.findMany.mockResolvedValue([]);
      mockPrisma.listing.count.mockResolvedValue(0);

      await service.search({ verticalCode: mockVerticalCode });

      expect(mockPrisma.listing.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: 'PUBLISHED',
          }),
        }),
      );
    });
  });

  describe('getMyListings', () => {
    it('should return user listings with all statuses', async () => {
      mockPrisma.listing.findMany.mockResolvedValue([mockListing]);
      mockPrisma.listing.count.mockResolvedValue(1);

      const result = await service.getMyListings(mockUserId);

      expect(result.data).toHaveLength(1);
      expect(mockPrisma.listing.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            skilledUserId: mockUserId,
          }),
        }),
      );
    });

    it('should filter by status when specified', async () => {
      mockPrisma.listing.findMany.mockResolvedValue([]);
      mockPrisma.listing.count.mockResolvedValue(0);

      await service.getMyListings(mockUserId, 'DRAFT');

      expect(mockPrisma.listing.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            skilledUserId: mockUserId,
            status: 'DRAFT',
          }),
        }),
      );
    });
  });
});
