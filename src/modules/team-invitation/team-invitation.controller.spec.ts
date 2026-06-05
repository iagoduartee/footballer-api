import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { TeamInvitationController } from './team-invitation.controller';
import { TeamInvitationService } from './team-invitation.service';
import { TeamInvitationStatus } from './enums/team-invitation-status.enum';

describe('TeamInvitationController', () => {
  let controller: TeamInvitationController;
  let teamInvitationService: {
    getMyInvitationsByUserId: jest.Mock;
  };

  const userId = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TeamInvitationController],
      providers: [
        {
          provide: JwtService,
          useValue: { verify: jest.fn() },
        },
        {
          provide: TeamInvitationService,
          useValue: {
            createTeamInvitation: jest.fn(),
            getMyInvitations: jest.fn(),
            getMyInvitationsByUserId: jest.fn().mockResolvedValue([]),
            acceptTeamInvitation: jest.fn(),
            acceptTeamInvitationByUserId: jest.fn(),
            declineTeamInvitation: jest.fn(),
            declineTeamInvitationByUserId: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<TeamInvitationController>(TeamInvitationController);
    teamInvitationService = module.get(TeamInvitationService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('getMyInvitations passes undefined status when query omitted (pipe result)', async () => {
    await controller.getMyInvitations(userId, undefined);
    expect(teamInvitationService.getMyInvitationsByUserId).toHaveBeenCalledWith(
      userId,
      undefined,
    );
  });

  it('getMyInvitations passes status when provided', async () => {
    await controller.getMyInvitations(
      userId,
      TeamInvitationStatus.PENDING,
    );
    expect(teamInvitationService.getMyInvitationsByUserId).toHaveBeenCalledWith(
      userId,
      TeamInvitationStatus.PENDING,
    );
  });
});
