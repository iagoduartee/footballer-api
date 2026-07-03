import { Test, TestingModule } from '@nestjs/testing';
import { TeamService } from './team.service';
import { CreateTeamUseCase } from './use-cases/create-team.usecase';
import { FindAllTeamsUseCase } from './use-cases/find-all-teams.usecase';
import { GetMyTeamByCoachProfileIdUseCase } from './use-cases/get-my-team-by-coach-profile-id.usecase';
import { GetMyTeamUseCase } from './use-cases/get-my-team.usecase';
import { GetTeamMembersUseCase } from './use-cases/get-team-members.usecase';
import { GetTeamWithRosterUseCase } from './use-cases/get-team-with-roster.usecase';
import { UpdateTeamBrandingAsCoachUseCase } from './use-cases/update-team-branding-as-coach.usecase';

describe('TeamService', () => {
  let service: TeamService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TeamService,
        {
          provide: CreateTeamUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: FindAllTeamsUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: GetMyTeamUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: GetMyTeamByCoachProfileIdUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: GetTeamMembersUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: GetTeamWithRosterUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: UpdateTeamBrandingAsCoachUseCase,
          useValue: { executeByUserId: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<TeamService>(TeamService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
