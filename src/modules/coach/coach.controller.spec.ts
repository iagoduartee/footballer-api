import { Test, TestingModule } from '@nestjs/testing';
import { CoachController } from './coach.controller';
import { CoachService } from './coach.service';

describe('CoachController', () => {
  let controller: CoachController;
  let coachService: {
    getCoachHome: jest.Mock;
    getMyTeamByCoachProfileId: jest.Mock;
    getTeamInvitationsAsCoach: jest.Mock;
  };

  const coachProfileIdHeader = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CoachController],
      providers: [
        {
          provide: CoachService,
          useValue: {
            createCoachProfile: jest.fn(),
            createTeamInvitationAsCoach: jest.fn(),
            findCoachProfileByUserId: jest.fn(),
            getCoachHome: jest.fn().mockResolvedValue({
              coach: { id: coachProfileIdHeader },
              team: null,
            }),
            getMyTeamByCoachProfileId: jest.fn(),
            getTeamInvitationsAsCoach: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<CoachController>(CoachController);
    coachService = module.get(CoachService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('getCoachHome uses x-coach-profile-id and delegates to service', async () => {
    await controller.getCoachHome(coachProfileIdHeader);
    expect(coachService.getCoachHome).toHaveBeenCalledWith(coachProfileIdHeader);
  });

  it('getMyTeam uses x-coach-profile-id and delegates to service', async () => {
    await controller.getMyTeam(coachProfileIdHeader);
    expect(coachService.getMyTeamByCoachProfileId).toHaveBeenCalledWith(
      coachProfileIdHeader,
    );
  });

  it('getTeamInvitationsAsCoach uses x-coach-profile-id and delegates to service', async () => {
    await controller.getTeamInvitationsAsCoach(
      coachProfileIdHeader,
      undefined,
    );
    expect(coachService.getTeamInvitationsAsCoach).toHaveBeenCalledWith(
      coachProfileIdHeader,
      undefined,
    );
  });
});
