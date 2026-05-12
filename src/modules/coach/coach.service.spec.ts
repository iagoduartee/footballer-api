import { Test, TestingModule } from '@nestjs/testing';
import { CoachService } from './coach.service';
import { CreateCoachProfileUseCase } from './use-cases/create-coach-profile.usecase';
import { CreateTeamInvitationAsCoachUseCase } from './use-cases/create-team-invitation-as-coach.usecase';
import { FindCoachProfileByUserIdUseCase } from './use-cases/find-coach-profile-by-user-id.usecase';
import { GetCoachHomeUseCase } from './use-cases/get-coach-home.usecase';
import { GetTeamInvitationsAsCoachUseCase } from './use-cases/get-team-invitations-as-coach.usecase';
import { TeamService } from '../team/team.service';

describe('CoachService', () => {
  let service: CoachService;
  let getCoachHomeUseCase: { execute: jest.Mock };
  let getTeamInvitationsAsCoachUseCase: { execute: jest.Mock };
  let teamService: { getMyTeamByCoachProfileId: jest.Mock };

  beforeEach(async () => {
    teamService = { getMyTeamByCoachProfileId: jest.fn() };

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
});
