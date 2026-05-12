import { Test, TestingModule } from '@nestjs/testing';
import { TeamMembershipService } from './team-membership.service';
import { FindAllTeamMembershipsByTeamIdUseCase } from './use-cases/find-all-team-memberships-by-team-id.usecase';
import { FindTeamMembershipByPlayerIdUseCase } from './use-cases/find-team-membership-by-player-id.usecase';
import { LeaveTeamMembershipUseCase } from './use-cases/leave-team-membership.usecase';

describe('TeamMembershipService', () => {
  let service: TeamMembershipService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TeamMembershipService,
        {
          provide: FindAllTeamMembershipsByTeamIdUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: FindTeamMembershipByPlayerIdUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: LeaveTeamMembershipUseCase,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<TeamMembershipService>(TeamMembershipService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
