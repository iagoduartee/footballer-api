import { NotFoundException } from '@nestjs/common';
import { TeamInvitationStatus } from '../../team-invitation/enums/team-invitation-status.enum';
import { TeamInvitationRepository } from '../../team-invitation/repositories/team-invitation.repository';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { PlayerProfileRepository } from '../repositories/player-profile.repository';
import { GetPlayerHomeUseCase } from './get-player-home.usecase';

describe('GetPlayerHomeUseCase', () => {
  let useCase: GetPlayerHomeUseCase;

  const playerProfileRepository = {
    findById: jest.fn(),
  } as unknown as PlayerProfileRepository;

  const teamMembershipRepository = {
    findActiveByPlayerId: jest.fn(),
    findAllByTeamId: jest.fn(),
  } as unknown as TeamMembershipRepository;

  const teamInvitationRepository = {
    findByPlayerAndStatus: jest.fn(),
  } as unknown as TeamInvitationRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetPlayerHomeUseCase(
      playerProfileRepository,
      teamMembershipRepository,
      teamInvitationRepository,
    );
  });

  it('throws not found when player profile does not exist', async () => {
    (playerProfileRepository.findById as jest.Mock).mockResolvedValue(null);

    await expect(useCase.execute('player-id')).rejects.toThrow(NotFoundException);
  });

  it('returns null team and pending invites when player has no active team', async () => {
    (playerProfileRepository.findById as jest.Mock).mockResolvedValue({
      id: 'player-id',
      position: 'FW',
      foot: 'RIGHT',
      height: 180,
      user: {
        id: 'user-id',
        name: 'Player Name',
        email: 'player@test.com',
        username: null,
        birthdate: new Date('1995-01-15'),
        createdAt: null,
      },
    });
    (teamMembershipRepository.findActiveByPlayerId as jest.Mock).mockResolvedValue(
      null,
    );
    (teamInvitationRepository.findByPlayerAndStatus as jest.Mock).mockResolvedValue(
      [],
    );

    const result = await useCase.execute('player-id');

    expect(result.team).toBeNull();
    expect(result.pendingInvites).toEqual([]);
    expect(teamInvitationRepository.findByPlayerAndStatus).toHaveBeenCalledWith(
      'player-id',
      TeamInvitationStatus.PENDING,
    );
  });

  it('includes invite team coach summary in pending invites', async () => {
    (playerProfileRepository.findById as jest.Mock).mockResolvedValue({
      id: 'player-id',
      position: 'FW',
      foot: 'RIGHT',
      height: 180,
      user: {
        id: 'user-id',
        name: 'Player Name',
        email: 'player@test.com',
        username: null,
        birthdate: new Date('1995-01-15'),
        createdAt: null,
      },
    });
    (teamMembershipRepository.findActiveByPlayerId as jest.Mock).mockResolvedValue(
      null,
    );
    (teamInvitationRepository.findByPlayerAndStatus as jest.Mock).mockResolvedValue(
      [
        {
          id: 'invite-1',
          status: TeamInvitationStatus.PENDING,
          createdAt: new Date('2026-04-29T20:27:45.116Z'),
          respondedAt: null,
          team: {
            id: 'team-1',
            name: 'Sisterhood FC',
            coach: {
              id: 'coach-1',
              user: { id: 'coach-user-1', name: 'Coach Name' },
            },
          },
          player: {
            id: 'player-id',
            position: 'FW',
            foot: 'RIGHT',
            height: 180,
            user: {
              id: 'user-id',
              name: 'Player Name',
              email: 'player@test.com',
              username: null,
              birthdate: new Date('1995-01-15'),
              createdAt: null,
            },
          },
        },
      ],
    );

    const result = await useCase.execute('player-id');

    expect(result.pendingInvites[0].team.coach).toEqual({
      id: 'coach-1',
      name: 'Coach Name',
    });
  });
});
