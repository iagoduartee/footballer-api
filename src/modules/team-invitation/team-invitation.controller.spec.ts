import { Test, TestingModule } from '@nestjs/testing';
import { TeamInvitationController } from './team-invitation.controller';
import { TeamInvitationService } from './team-invitation.service';
import { TeamInvitationStatus } from './enums/team-invitation-status.enum';

describe('TeamInvitationController', () => {
  let controller: TeamInvitationController;
  let teamInvitationService: {
    getMyInvitations: jest.Mock;
  };

  const playerProfileIdHeader = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TeamInvitationController],
      providers: [
        {
          provide: TeamInvitationService,
          useValue: {
            createTeamInvitation: jest.fn(),
            getMyInvitations: jest.fn().mockResolvedValue([]),
            acceptTeamInvitation: jest.fn(),
            declineTeamInvitation: jest.fn(),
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
    await controller.getMyInvitations(playerProfileIdHeader, undefined);
    expect(teamInvitationService.getMyInvitations).toHaveBeenCalledWith(
      playerProfileIdHeader,
      undefined,
    );
  });

  it('getMyInvitations passes status when provided', async () => {
    await controller.getMyInvitations(
      playerProfileIdHeader,
      TeamInvitationStatus.PENDING,
    );
    expect(teamInvitationService.getMyInvitations).toHaveBeenCalledWith(
      playerProfileIdHeader,
      TeamInvitationStatus.PENDING,
    );
  });
});
