import { Test, TestingModule } from '@nestjs/testing';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';

describe('SearchController', () => {
  let controller: SearchController;
  let searchService: {
    search: jest.Mock;
  };

  beforeEach(async () => {
    searchService = {
      search: jest.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SearchController],
      providers: [
        {
          provide: SearchService,
          useValue: searchService,
        },
      ],
    }).compile();

    controller = module.get<SearchController>(SearchController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('delegates search to service with query dto', async () => {
    const query = { q: 'Iago', minRating: 6.5 };
    const response = {
      players: [],
      playersTotal: 0,
      coaches: [],
      teams: [],
      tournaments: [],
    };
    searchService.search.mockResolvedValue(response);

    const result = await controller.search(query);

    expect(searchService.search).toHaveBeenCalledWith(query);
    expect(result).toBe(response);
  });
});
