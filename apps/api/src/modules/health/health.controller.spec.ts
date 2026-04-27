import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  let controller: HealthController;
  let healthService: HealthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthService,
          useValue: {
            check: jest.fn().mockReturnValue({
              status: 'ok',
              timestamp: new Date().toISOString(),
              version: '0.1.0',
              uptime: 1000,
            }),
            checkReadiness: jest.fn().mockResolvedValue({
              status: 'ok',
              timestamp: new Date().toISOString(),
              checks: {
                database: { status: 'ok' },
              },
            }),
          },
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    healthService = module.get<HealthService>(HealthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('check', () => {
    it('should return health status', () => {
      const result = controller.check();

      expect(result).toHaveProperty('status', 'ok');
      expect(result).toHaveProperty('timestamp');
      expect(result).toHaveProperty('version');
      expect(healthService.check).toHaveBeenCalled();
    });
  });

  describe('ready', () => {
    it('should return readiness status', async () => {
      const result = await controller.ready();

      expect(result).toHaveProperty('status', 'ok');
      expect(result).toHaveProperty('checks');
      expect(healthService.checkReadiness).toHaveBeenCalled();
    });
  });
});
