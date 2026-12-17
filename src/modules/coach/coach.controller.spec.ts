import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { CoachController } from './coach.controller';
import { CoachService } from './coach.service';

describe('CoachController', () => {
  let controller: CoachController;
  let coachService: {
    getCoachHomeByUserId: jest.Mock;
    getMatchEvaluationDetailByUserId: jest.Mock;
    listMatchEvaluationsByUserId: jest.Mock;
    submitMatchEvaluationByUserId: jest.Mock;
    createTeamAsCoachByUserId: jest.Mock;
    getMyTeamByCoachUserId: jest.Mock;
    getTeamInvitationsAsCoachByUserId: jest.Mock;
  };

  const userId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
  const coachProfileId = 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CoachController],
      providers: [
        {
          provide: JwtService,
          useValue: { verify: jest.fn() },
        },
        {
          provide: CoachService,
          useValue: {
            createCoachProfile: jest.fn(),
            createTeamInvitationAsCoach: jest.fn(),
            createTeamInvitationAsCoachByUserId: jest.fn(),
            findCoachProfileByUserId: jest.fn(),
            getCoachHome: jest.fn(),
            getCoachHomeByUserId: jest.fn().mockResolvedValue({
              coach: { id: coachProfileId },
              team: null,
              matchEvaluations: [],
            }),
            getMatchEvaluationDetailByUserId: jest.fn(),
            listMatchEvaluationsByUserId: jest.fn(),
            submitMatchEvaluationByUserId: jest.fn(),
            createTeamAsCoachByUserId: jest.fn(),
            getMyTeamByCoachProfileId: jest.fn(),
            getMyTeamByCoachUserId: jest.fn(),
            getTeamInvitationsAsCoach: jest.fn(),
            getTeamInvitationsAsCoachByUserId: jest.fn(),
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

  it('getCoachHome uses authenticated user id and delegates to service', async () => {
    await controller.getCoachHome(userId);
    expect(coachService.getCoachHomeByUserId).toHaveBeenCalledWith(userId);
  });

  it('listMatchEvaluations uses authenticated user id and delegates to service', async () => {
    await controller.listMatchEvaluations(userId);
    expect(coachService.listMatchEvaluationsByUserId).toHaveBeenCalledWith(
      userId,
    );
  });

  it('getMatchEvaluationDetail uses authenticated user id and delegates to service', async () => {
    const evaluationId = 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33';
    await controller.getMatchEvaluationDetail(userId, evaluationId);
    expect(coachService.getMatchEvaluationDetailByUserId).toHaveBeenCalledWith(
      userId,
      evaluationId,
    );
  });

  it('submitMatchEvaluation uses authenticated user id and delegates to service', async () => {
    const evaluationId = 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33';
    const body = {
      playerEvaluations: [
        {
          playerId: 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
          tacticalScore: 4,
          physicalScore: 5,
          technicalScore: 3,
          teamplayScore: 4,
        },
      ],
    };
    await controller.submitMatchEvaluation(userId, evaluationId, body);
    expect(coachService.submitMatchEvaluationByUserId).toHaveBeenCalledWith(
      userId,
      evaluationId,
      body,
    );
  });

  it('createTeamAsCoach uses authenticated user id and delegates to service', async () => {
    const body = {
      name: 'FC Porto',
      city: 'Porto',
      state: 'RJ',
      about: 'Clube amador',
    };
    await controller.createTeamAsCoach(userId, body);
    expect(coachService.createTeamAsCoachByUserId).toHaveBeenCalledWith(
      userId,
      body,
    );
  });

  it('getMyTeam uses authenticated user id and delegates to service', async () => {
    await controller.getMyTeam(userId);
    expect(coachService.getMyTeamByCoachUserId).toHaveBeenCalledWith(userId);
  });

  it('getTeamInvitationsAsCoach uses authenticated user id and delegates to service', async () => {
    await controller.getTeamInvitationsAsCoach(userId, undefined);
    expect(
      coachService.getTeamInvitationsAsCoachByUserId,
    ).toHaveBeenCalledWith(
      userId,
      undefined,
    );
  });
});
