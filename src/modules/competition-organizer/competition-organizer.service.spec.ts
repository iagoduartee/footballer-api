import { Test, TestingModule } from '@nestjs/testing';
import { CompetitionOrganizerService } from './competition-organizer.service';
import { CreateCompetitionOrganizerUseCase } from './use-cases/create-competition-organizer.usecase';
import { FindCompetitionOrganizerByIdUseCase } from './use-cases/find-competition-organizer-by-id.usecase';
import { GetCompetitionOrganizerDashboardUseCase } from './use-cases/get-competition-organizer-dashboard.usecase';
import { GetMyTournamentsUseCase } from './use-cases/get-my-tournaments.usecase';

describe('CompetitionOrganizerService', () => {
  let service: CompetitionOrganizerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompetitionOrganizerService,
        {
          provide: CreateCompetitionOrganizerUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: FindCompetitionOrganizerByIdUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: GetCompetitionOrganizerDashboardUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: GetMyTournamentsUseCase,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<CompetitionOrganizerService>(
      CompetitionOrganizerService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
