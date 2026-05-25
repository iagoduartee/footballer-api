import { Test, TestingModule } from '@nestjs/testing';
import { TournamentService } from './tournament.service';
import { FindTournamentByIdUseCase } from './use-cases/find-tournament-by-id.usecase';

describe('TournamentService', () => {
  let service: TournamentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TournamentService,
        {
          provide: FindTournamentByIdUseCase,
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
