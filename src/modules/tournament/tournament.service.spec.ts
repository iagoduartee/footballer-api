import { Test, TestingModule } from '@nestjs/testing';
import { TournamentService } from './tournament.service';
import { CreateTournamentUseCase } from './use-cases/create-tournament.usecase';
import { FindTournamentByIdUseCase } from './use-cases/find-tournament-by-id.usecase';
import { SearchUpcomingTournamentsUseCase } from './use-cases/search-upcoming-tournaments.usecase';

describe('TournamentService', () => {
  let service: TournamentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TournamentService,
        {
          provide: CreateTournamentUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: FindTournamentByIdUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: SearchUpcomingTournamentsUseCase,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<TournamentService>(TournamentService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
