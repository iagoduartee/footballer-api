import { ConflictException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { PlayerProfileRepository } from '../../player/repositories/player-profile.repository';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { TeamRepository } from '../../team/repositories/team.repository';
import { TeamInvitationStatus } from '../enums/team-invitation-status.enum';
import { TeamInvitationRepository } from '../repositories/team-invitation.repository';
import { CreateTeamInvitationUseCase } from './create-team-invitation.usecase';

describe('CreateTeamInvitationUseCase', () => {
  const teamRepository = {
    findById: jest.fn(),
  } as unknown as TeamRepository;

  const playerProfileRepository = {
    findById: jest.fn(),
  } as unknown as PlayerProfileRepository;

  const teamInvitationRepository = {
    findByTeamAndPlayer: jest.fn(),
    create: jest.fn(),
  } as unknown as TeamInvitationRepository;

  const teamMembershipRepository = {
    findActiveByPlayerId: jest.fn(),
  } as unknown as TeamMembershipRepository;

  const useCase = new CreateTeamInvitationUseCase(
    teamInvitationRepository,
    teamRepository,
    playerProfileRepository,
    teamMembershipRepository,
  );

  const input = {
    teamId: 'team-1',
    playerId: 'player-1',
    message: 'Vem jogar',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (teamRepository.findById as jest.Mock).mockResolvedValue({ id: 'team-1' });
    (playerProfileRepository.findById as jest.Mock).mockResolvedValue({
      id: 'player-1',
    });
    (teamMembershipRepository.findActiveByPlayerId as jest.Mock).mockResolvedValue(
      null,
    );
    (teamInvitationRepository.findByTeamAndPlayer as jest.Mock).mockResolvedValue(
      null,
    );
  });

  it('rejects a second pending invitation for the same player', async () => {
    (teamInvitationRepository.findByTeamAndPlayer as jest.Mock).mockResolvedValue({
      id: 'inv-1',
      status: TeamInvitationStatus.PENDING,
    });

    await expect(useCase.execute(input)).rejects.toThrow(
      new ConflictException('A pending invitation already exists for this player'),
    );
    expect(teamInvitationRepository.create).not.toHaveBeenCalled();
  });

  it('rejects an invitation for a player already on the team', async () => {
    (teamMembershipRepository.findActiveByPlayerId as jest.Mock).mockResolvedValue({
      team: { id: 'team-1' },
    });

    await expect(useCase.execute(input)).rejects.toThrow(
      new ConflictException('Player is already an active member of this team'),
    );
    expect(teamInvitationRepository.create).not.toHaveBeenCalled();
  });

  it('maps a unique constraint failure to a conflict', async () => {
    const driverError = { code: '23505' };
    (teamInvitationRepository.create as jest.Mock).mockRejectedValue(
      new QueryFailedError('INSERT', [], driverError),
    );

    await expect(useCase.execute(input)).rejects.toThrow(
      new ConflictException('This player already has an invitation from this team'),
    );
  });
});
