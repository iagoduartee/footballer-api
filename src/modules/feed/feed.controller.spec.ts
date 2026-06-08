import { CanActivate } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtAuthGuard } from '../../common/auth/jwt-auth.guard';
import { FeedController } from './feed.controller';
import { FeedService } from './feed.service';

const allowGuard: CanActivate = { canActivate: () => true };

describe('FeedController', () => {
  let controller: FeedController;

  const feedServiceMock = {
    listFeed: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FeedController],
      providers: [{ provide: FeedService, useValue: feedServiceMock }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(allowGuard)
      .compile();
    controller = module.get<FeedController>(FeedController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('delegates list feed to service', async () => {
    const expected = { items: [], nextCursor: null };
    feedServiceMock.listFeed.mockResolvedValue(expected);
    const result = await controller.listFeed({ limit: 20 });
    expect(result).toEqual(expected);
    expect(feedServiceMock.listFeed).toHaveBeenCalledWith({ limit: 20 });
  });
});
