import { Test, TestingModule } from '@nestjs/testing';
import { CompetitionOrganizerService } from './competition-organizer.service';
import { FindCompetitionOrganizerByIdUseCase } from './use-cases/find-competition-organizer-by-id.usecase';

describe('CompetitionOrganizerService', () => {
  let service: CompetitionOrganizerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompetitionOrganizerService,
        {
          provide: FindCompetitionOrganizerByIdUseCase,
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
