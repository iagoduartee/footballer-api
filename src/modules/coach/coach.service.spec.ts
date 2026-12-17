import { Test, TestingModule } from '@nestjs/testing';
import { CoachService } from './coach.service';
import { CreateCoachProfileUseCase } from './use-cases/create-coach-profile.usecase';
import { CreateTeamInvitationAsCoachUseCase } from './use-cases/create-team-invitation-as-coach.usecase';
import { FindCoachProfileByUserIdUseCase } from './use-cases/find-coach-profile-by-user-id.usecase';
import { GetCoachHomeUseCase } from './use-cases/get-coach-home.usecase';
import { GetMyCoachProfileUseCase } from './use-cases/get-my-coach-profile.usecase';
import { GetPublicCoachProfileUseCase } from './use-cases/get-public-coach-profile.usecase';
import { GetMatchEvaluationDetailAsCoachUseCase } from './use-cases/get-match-evaluation-detail-as-coach.usecase';
import { GetMatchEvaluationsAsCoachUseCase } from './use-cases/get-match-evaluations-as-coach.usecase';
import { GetTeamInvitationsAsCoachUseCase } from './use-cases/get-team-invitations-as-coach.usecase';
import { SubmitMatchEvaluationAsCoachUseCase } from './use-cases/submit-match-evaluation-as-coach.usecase';
import { TeamService } from '../team/team.service';

describe('CoachService', () => {
  let service: CoachService;
  let getCoachHomeUseCase: { execute: jest.Mock };
  let getTeamInvitationsAsCoachUseCase: { execute: jest.Mock };
  let teamService: {
    getMyTeamByCoachProfileId: jest.Mock;
    createTeamAsCoachByUserId: jest.Mock;
  };

  beforeEach(async () => {
    teamService = {
      getMyTeamByCoachProfileId: jest.fn(),
      createTeamAsCoachByUserId: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CoachService,
        {
          provide: CreateCoachProfileUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: CreateTeamInvitationAsCoachUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: FindCoachProfileByUserIdUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: GetCoachHomeUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: GetMyCoachProfileUseCase,
          useValue: { execute: jest.fn(), executeByUserId: jest.fn() },
        },
        {
          provide: GetPublicCoachProfileUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: GetMatchEvaluationDetailAsCoachUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: GetMatchEvaluationsAsCoachUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: SubmitMatchEvaluationAsCoachUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: GetTeamInvitationsAsCoachUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: TeamService,
          useValue: teamService,
        },
      ],
    }).compile();

    service = module.get<CoachService>(CoachService);
    getCoachHomeUseCase = module.get(GetCoachHomeUseCase);
    getTeamInvitationsAsCoachUseCase = module.get(
      GetTeamInvitationsAsCoachUseCase,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('getCoachHome forwards to use case', async () => {
    await service.getCoachHome('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11');
    expect(getCoachHomeUseCase.execute).toHaveBeenCalledWith(
      'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    );
  });

  it('createTeamAsCoachByUserId forwards to TeamService', async () => {
    const input = { name: 'FC Porto' };
    teamService.createTeamAsCoachByUserId.mockResolvedValue({
      id: 'team-id',
      name: 'FC Porto',
    });

    const result = await service.createTeamAsCoachByUserId('user-id', input);

    expect(teamService.createTeamAsCoachByUserId).toHaveBeenCalledWith(
      'user-id',
      input,
    );
    expect(result.id).toBe('team-id');
  });

  it('getMyTeamByCoachProfileId forwards to TeamService', async () => {
    const coachId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
    const dto = { id: 'team-1', name: 'Side', players: [] };
    teamService.getMyTeamByCoachProfileId.mockResolvedValue(dto);

    const result = await service.getMyTeamByCoachProfileId(coachId);

    expect(teamService.getMyTeamByCoachProfileId).toHaveBeenCalledWith(coachId);
    expect(result).toBe(dto);
  });

  it('getTeamInvitationsAsCoach forwards to use case', async () => {
    const coachId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
    await service.getTeamInvitationsAsCoach(coachId);
    expect(getTeamInvitationsAsCoachUseCase.execute).toHaveBeenCalledWith(
      coachId,
      undefined,
    );
  });

  it('getMatchEvaluationDetailByUserId resolves coach and forwards to use case', async () => {
    const findCoachUseCase = service['findCoachProfileByUserIdUseCase'] as {
      execute: jest.Mock;
    };
    const getDetailUseCase = service[
      'getMatchEvaluationDetailAsCoachUseCase'
    ] as { execute: jest.Mock };
    findCoachUseCase.execute.mockResolvedValue({ id: 'coach-id' });
    getDetailUseCase.execute.mockResolvedValue({ id: 'evaluation-id' });

    const result = await service.getMatchEvaluationDetailByUserId(
      'user-id',
      'evaluation-id',
    );

    expect(findCoachUseCase.execute).toHaveBeenCalledWith('user-id');
    expect(getDetailUseCase.execute).toHaveBeenCalledWith(
      'coach-id',
      'evaluation-id',
    );
    expect(result.id).toBe('evaluation-id');
  });

  it('submitMatchEvaluationByUserId resolves coach and forwards to use case', async () => {
    const findCoachUseCase = service['findCoachProfileByUserIdUseCase'] as {
      execute: jest.Mock;
    };
    const submitUseCase = service[
      'submitMatchEvaluationAsCoachUseCase'
    ] as { execute: jest.Mock };
    findCoachUseCase.execute.mockResolvedValue({ id: 'coach-id' });
    submitUseCase.execute.mockResolvedValue({
      id: 'evaluation-id',
      isSubmitted: true,
    });
    const input = {
      playerEvaluations: [
        {
          playerId: 'player-id',
          tacticalScore: 4,
          physicalScore: 4,
          technicalScore: 4,
          teamplayScore: 4,
        },
      ],
    };

    const result = await service.submitMatchEvaluationByUserId(
      'user-id',
      'evaluation-id',
      input,
    );

    expect(findCoachUseCase.execute).toHaveBeenCalledWith('user-id');
    expect(submitUseCase.execute).toHaveBeenCalledWith(
      'coach-id',
      'evaluation-id',
      input,
    );
    expect(result.isSubmitted).toBe(true);
  });

  it('listMatchEvaluationsByUserId resolves coach and forwards to use case', async () => {
    const findCoachUseCase = service['findCoachProfileByUserIdUseCase'] as {
      execute: jest.Mock;
    };
    const listUseCase = service['getMatchEvaluationsAsCoachUseCase'] as {
      execute: jest.Mock;
    };
    findCoachUseCase.execute.mockResolvedValue({ id: 'coach-id' });
    listUseCase.execute.mockResolvedValue([]);

    const result = await service.listMatchEvaluationsByUserId('user-id');

    expect(findCoachUseCase.execute).toHaveBeenCalledWith('user-id');
    expect(listUseCase.execute).toHaveBeenCalledWith('coach-id');
    expect(result).toEqual([]);
  });
});
