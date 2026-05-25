import { Test, TestingModule } from '@nestjs/testing';
import { CompetitionOrganizerController } from './competition-organizer.controller';
import { CompetitionOrganizerService } from './competition-organizer.service';

describe('CompetitionOrganizerController', () => {
  let controller: CompetitionOrganizerController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CompetitionOrganizerController],
      providers: [
        {
          provide: CompetitionOrganizerService,
          useValue: {
            findById: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<CompetitionOrganizerController>(
      CompetitionOrganizerController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
