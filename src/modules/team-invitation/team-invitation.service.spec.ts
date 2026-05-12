import { Test, TestingModule } from '@nestjs/testing';
import { TeamInvitationStatus } from './enums/team-invitation-status.enum';
import { TeamInvitationService } from './team-invitation.service';
import { AcceptTeamInvitationUseCase } from './use-cases/accept-team-invitation.usecase';
import { DeclineTeamInvitationUseCase } from './use-cases/decline-team-invitation.usecase';
import { CreateTeamInvitationUseCase } from './use-cases/create-team-invitation.usecase';
import { GetMyTeamInvitationsUseCase } from './use-cases/get-my-team-invitations.usecase';

describe('TeamInvitationService', () => {
  let service: TeamInvitationService;
  let getMyTeamInvitationsUseCase: { execute: jest.Mock };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TeamInvitationService,
        {
          provide: CreateTeamInvitationUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: GetMyTeamInvitationsUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: AcceptTeamInvitationUseCase,
          useValue: { execute: jest.fn() },
        },
        {
          provide: DeclineTeamInvitationUseCase,
          useValue: { execute: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<TeamInvitationService>(TeamInvitationService);
    getMyTeamInvitationsUseCase = module.get(GetMyTeamInvitationsUseCase);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('getMyInvitations forwards undefined status when omitted', async () => {
    await service.getMyInvitations('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11');
    expect(getMyTeamInvitationsUseCase.execute).toHaveBeenCalledWith(
      'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      undefined,
    );
  });

  it('getMyInvitations forwards status filter when provided', async () => {
    await service.getMyInvitations(
      'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      TeamInvitationStatus.PENDING,
    );
    expect(getMyTeamInvitationsUseCase.execute).toHaveBeenCalledWith(
      'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      TeamInvitationStatus.PENDING,
    );
  });
});
