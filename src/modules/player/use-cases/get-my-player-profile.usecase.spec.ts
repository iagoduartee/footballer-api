import { NotFoundException } from '@nestjs/common';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { PlayerProfileRepository } from '../repositories/player-profile.repository';
import { GetMyPlayerProfileUseCase } from './get-my-player-profile.usecase';

describe('GetMyPlayerProfileUseCase', () => {
  let useCase: GetMyPlayerProfileUseCase;

  const playerProfileRepository = {
    findById: jest.fn(),
  } as unknown as PlayerProfileRepository;

  const teamMembershipRepository = {
    findActiveByPlayerId: jest.fn(),
  } as unknown as TeamMembershipRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetMyPlayerProfileUseCase(
      playerProfileRepository,
      teamMembershipRepository,
    );
  });

  it('throws not found when player profile does not exist', async () => {
    (playerProfileRepository.findById as jest.Mock).mockResolvedValue(null);

    await expect(useCase.execute('player-id')).rejects.toThrow(NotFoundException);
  });

  it('returns null team when player has no active membership', async () => {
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

    const result = await useCase.execute('player-id');

    expect(result.team).toBeNull();
    expect(result.player.id).toBe('player-id');
    expect(result.player.user.name).toBe('Player Name');
  });

  it('returns team summary when player has active membership', async () => {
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
    (teamMembershipRepository.findActiveByPlayerId as jest.Mock).mockResolvedValue({
      team: {
        id: 'team-1',
        name: 'Sisterhood FC',
        coach: {
          id: 'coach-1',
          user: { id: 'coach-user-1', name: 'Coach Name' },
        },
      },
    });

    const result = await useCase.execute('player-id');

    expect(result.team).toEqual({
      id: 'team-1',
      name: 'Sisterhood FC',
      coach: { id: 'coach-1', name: 'Coach Name' },
    });
  });
});
