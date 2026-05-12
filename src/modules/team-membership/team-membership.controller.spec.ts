import { Test, TestingModule } from '@nestjs/testing';
import { TeamMembershipController } from './team-membership.controller';
import { TeamMembershipService } from './team-membership.service';

describe('TeamMembershipController', () => {
  let controller: TeamMembershipController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TeamMembershipController],
      providers: [
        {
          provide: TeamMembershipService,
          useValue: {
            getAllByTeamId: jest.fn(),
            getByPlayerId: jest.fn(),
            leaveByPlayerId: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<TeamMembershipController>(TeamMembershipController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
