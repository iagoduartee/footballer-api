import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { CompetitionOrganizerController } from './competition-organizer.controller';
import { CompetitionOrganizerService } from './competition-organizer.service';

describe('CompetitionOrganizerController', () => {
  let controller: CompetitionOrganizerController;
  let competitionOrganizerService: {
    create: jest.Mock;
    findById: jest.Mock;
    getMyHome: jest.Mock;
    getMyTournaments: jest.Mock;
  };

  beforeEach(async () => {
    competitionOrganizerService = {
      create: jest.fn(),
      findById: jest.fn(),
      getMyHome: jest.fn(),
      getMyTournaments: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CompetitionOrganizerController],
      providers: [
        {
          provide: JwtService,
          useValue: { verify: jest.fn() },
        },
        {
          provide: CompetitionOrganizerService,
          useValue: competitionOrganizerService,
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

  it('delegates getMyTournaments to service with user id', async () => {
    const tournaments = [{ id: 'tournament-1' }];
    competitionOrganizerService.getMyTournaments.mockResolvedValue(tournaments);

    const result = await controller.getMyTournaments('owner-user-id');

    expect(competitionOrganizerService.getMyTournaments).toHaveBeenCalledWith(
      'owner-user-id',
    );
    expect(result).toBe(tournaments);
  });
});
