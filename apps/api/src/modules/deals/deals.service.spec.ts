import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { NotFoundException, ForbiddenException, BadRequestException, ConflictException } from '@nestjs/common';
import { DealsService } from './deals.service';

// Mock Prisma
const mockPrisma = {
  deal: {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  },
  listing: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
};

jest.mock('@zanza/database', () => ({
  prisma: mockPrisma,
}));

describe('DealsService', () => {
  let service: DealsService;
  let configService: ConfigService;

  const mockUserId = 'user-123';
  const mockSkilledUserId = 'skilled-456';
  const mockListingId = 'listing-789';
  const mockDealId = 'deal-abc';

  const mockListing = {
    id: mockListingId,
    skilledUserId: mockSkilledUserId,
    status: 'PUBLISHED',
    currency: 'EUR',
    priceValue: 100,
  };

  const mockDeal = {
    id: mockDealId,
    listingId: mockListingId,
    scoutUserId: mockUserId,
    skilledUserId: mockSkilledUserId,
    status: 'INTEREST_MANIFESTED',
    agreedAmount: null,
    feeAmount: null,
    currency: 'EUR',
    createdAt: new Date(),
    updatedAt: new Date(),
    listing: { id: mockListingId, title: 'Test Listing', verticalCode: 'REAL_ESTATE', priceValue: 100, currency: 'EUR' },
    scoutUser: { id: mockUserId, kycLevel: 'BASIC' },
    skilledUser: { id: mockSkilledUserId, kycLevel: 'VERIFIED' },
    stateHistory: [],
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DealsService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config: Record<string, number> = {
                'platform.feePercent': 10,
                'platform.dealExpiryHours': 72,
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<DealsService>(DealsService);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('manifestInterest', () => {
    it('should create a deal when scout manifests interest', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue(mockListing);
      mockPrisma.deal.findFirst.mockResolvedValue(null);
      mockPrisma.deal.create.mockResolvedValue(mockDeal);
      mockPrisma.listing.update.mockResolvedValue(mockListing);

      const result = await service.manifestInterest(mockUserId, { listingId: mockListingId });

      expect(result).toHaveProperty('id');
      expect(result.status).toBe('INTEREST_MANIFESTED');
      expect(mockPrisma.deal.create).toHaveBeenCalled();
      expect(mockPrisma.listing.update).toHaveBeenCalledWith({
        where: { id: mockListingId },
        data: { interestCount: { increment: 1 } },
      });
    });

    it('should throw NotFoundException when listing not found', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue(null);

      await expect(service.manifestInterest(mockUserId, { listingId: 'invalid' }))
        .rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when listing is not published', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue({ ...mockListing, status: 'DRAFT' });

      await expect(service.manifestInterest(mockUserId, { listingId: mockListingId }))
        .rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when user tries to buy own listing', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue({ ...mockListing, skilledUserId: mockUserId });

      await expect(service.manifestInterest(mockUserId, { listingId: mockListingId }))
        .rejects.toThrow(BadRequestException);
    });

    it('should throw ConflictException when user already has active deal', async () => {
      mockPrisma.listing.findUnique.mockResolvedValue(mockListing);
      mockPrisma.deal.findFirst.mockResolvedValue(mockDeal);

      await expect(service.manifestInterest(mockUserId, { listingId: mockListingId }))
        .rejects.toThrow(ConflictException);
    });
  });

  describe('proposeTerms', () => {
    it('should allow skilled user to propose terms', async () => {
      const dealWithInterest = { ...mockDeal, status: 'INTEREST_MANIFESTED' };
      mockPrisma.deal.findUnique.mockResolvedValue(dealWithInterest);
      mockPrisma.deal.update.mockResolvedValue({ ...dealWithInterest, status: 'TERMS_PROPOSED', agreedAmount: 100 });

      const result = await service.proposeTerms(mockSkilledUserId, { dealId: mockDealId, proposedAmount: 100 });

      expect(result.status).toBe('TERMS_PROPOSED');
      expect(mockPrisma.deal.update).toHaveBeenCalled();
    });

    it('should throw ForbiddenException when non-skilled user tries to propose', async () => {
      mockPrisma.deal.findUnique.mockResolvedValue(mockDeal);

      await expect(service.proposeTerms(mockUserId, { dealId: mockDealId, proposedAmount: 100 }))
        .rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException when deal not found', async () => {
      mockPrisma.deal.findUnique.mockResolvedValue(null);

      await expect(service.proposeTerms(mockSkilledUserId, { dealId: 'invalid', proposedAmount: 100 }))
        .rejects.toThrow(NotFoundException);
    });
  });

  describe('acceptTerms', () => {
    it('should allow scout to accept terms', async () => {
      const dealWithTerms = { ...mockDeal, status: 'TERMS_PROPOSED', agreedAmount: 100 };
      mockPrisma.deal.findUnique.mockResolvedValue(dealWithTerms);
      mockPrisma.deal.update.mockResolvedValue({ ...dealWithTerms, status: 'TERMS_ACCEPTED' });

      const result = await service.acceptTerms(mockUserId, { dealId: mockDealId });

      expect(result.status).toBe('TERMS_ACCEPTED');
    });

    it('should throw ForbiddenException when non-scout tries to accept', async () => {
      const dealWithTerms = { ...mockDeal, status: 'TERMS_PROPOSED' };
      mockPrisma.deal.findUnique.mockResolvedValue(dealWithTerms);

      await expect(service.acceptTerms(mockSkilledUserId, { dealId: mockDealId }))
        .rejects.toThrow(ForbiddenException);
    });

    it('should throw BadRequestException on invalid state transition', async () => {
      mockPrisma.deal.findUnique.mockResolvedValue(mockDeal); // status: INTEREST_MANIFESTED

      await expect(service.acceptTerms(mockUserId, { dealId: mockDealId }))
        .rejects.toThrow(BadRequestException);
    });
  });

  describe('reject', () => {
    it('should allow either party to reject', async () => {
      mockPrisma.deal.findUnique.mockResolvedValue(mockDeal);
      mockPrisma.deal.update.mockResolvedValue({ ...mockDeal, status: 'REJECTED' });

      const result = await service.reject(mockUserId, { dealId: mockDealId, reason: 'Changed my mind' });

      expect(result.status).toBe('REJECTED');
    });

    it('should throw ForbiddenException when unauthorized user tries to reject', async () => {
      mockPrisma.deal.findUnique.mockResolvedValue(mockDeal);

      await expect(service.reject('random-user', { dealId: mockDealId, reason: 'test' }))
        .rejects.toThrow(ForbiddenException);
    });
  });

  describe('findById', () => {
    it('should return deal for authorized user', async () => {
      mockPrisma.deal.findUnique.mockResolvedValue(mockDeal);

      const result = await service.findById(mockDealId, mockUserId);

      expect(result.id).toBe(mockDealId);
    });

    it('should throw ForbiddenException for unauthorized user', async () => {
      mockPrisma.deal.findUnique.mockResolvedValue(mockDeal);

      await expect(service.findById(mockDealId, 'random-user'))
        .rejects.toThrow(ForbiddenException);
    });
  });

  describe('getMyDeals', () => {
    it('should return paginated deals for user', async () => {
      mockPrisma.deal.findMany.mockResolvedValue([mockDeal]);
      mockPrisma.deal.count.mockResolvedValue(1);

      const result = await service.getMyDeals(mockUserId);

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });

    it('should filter by role when specified', async () => {
      mockPrisma.deal.findMany.mockResolvedValue([mockDeal]);
      mockPrisma.deal.count.mockResolvedValue(1);

      await service.getMyDeals(mockUserId, 'scout');

      expect(mockPrisma.deal.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ scoutUserId: mockUserId }),
        }),
      );
    });
  });
});
