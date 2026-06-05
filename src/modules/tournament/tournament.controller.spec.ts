import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { TournamentController } from './tournament.controller';
import { TournamentService } from './tournament.service';

describe('TournamentController', () => {
  let controller: TournamentController;
  let tournamentService: {
    create: jest.Mock;
    findById: jest.Mock;
    searchUpcoming: jest.Mock;
  };

  beforeEach(async () => {
    tournamentService = {
      create: jest.fn(),
      findById: jest.fn(),
      searchUpcoming: jest.fn(),
    };
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TournamentController],
      providers: [
        {
          provide: JwtService,
          useValue: { verify: jest.fn() },
        },
        {
          provide: TournamentService,
          useValue: tournamentService,
        },
      ],
    }).compile();

    controller = module.get<TournamentController>(TournamentController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('delegates searchUpcoming to service with query', async () => {
    const response = [{ id: 'tournament-1' }];
    tournamentService.searchUpcoming.mockResolvedValue(response);

    const result = await controller.searchUpcoming({ name: 'copa' });

    expect(tournamentService.searchUpcoming).toHaveBeenCalledWith({
      name: 'copa',
    });
    expect(result).toBe(response);
  });
});
