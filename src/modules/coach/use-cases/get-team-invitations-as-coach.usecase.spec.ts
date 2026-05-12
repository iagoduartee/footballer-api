import { NotFoundException } from '@nestjs/common';
import { TeamInvitationStatus } from '../../team-invitation/enums/team-invitation-status.enum';
import { TeamInvitationRepository } from '../../team-invitation/repositories/team-invitation.repository';
import { TeamRepository } from '../../team/repositories/team.repository';
import { GetTeamInvitationsAsCoachUseCase } from './get-team-invitations-as-coach.usecase';

describe('GetTeamInvitationsAsCoachUseCase', () => {
  let useCase: GetTeamInvitationsAsCoachUseCase;

  const teamRepository = {
    findByCoachId: jest.fn(),
  } as unknown as TeamRepository;

  const teamInvitationRepository = {
    findByTeamIdAndStatus: jest.fn(),
  } as unknown as TeamInvitationRepository;

  const invitationFixture = {
    id: 'inv-1',
    status: TeamInvitationStatus.PENDING,
    createdAt: new Date('2025-06-01'),
    respondedAt: null,
    message: 'Join us',
    team: {
      id: 'team-1',
      name: 'FC Test',
      coach: {
        id: 'coach-1',
        user: {
          id: 'user-c',
          name: 'Coach Name',
          email: 'coach@test.com',
          username: null,
          birthdate: new Date('1980-03-01'),
          createdAt: null,
        },
      },
    },
    player: {
      id: 'player-1',
      position: 'FW',
      foot: 'R',
      height: 180,
      isAvailableForOffers: true,
      user: {
        id: 'user-p',
        name: 'Player One',
        email: 'player@test.com',
        username: null,
        birthdate: new Date('2002-01-15'),
        createdAt: null,
      },
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetTeamInvitationsAsCoachUseCase(
      teamRepository,
      teamInvitationRepository,
    );
  });

  it('throws not found when coach has no team', async () => {
    (teamRepository.findByCoachId as jest.Mock).mockResolvedValue(null);

    await expect(useCase.execute('coach-id')).rejects.toThrow(NotFoundException);
    expect(teamInvitationRepository.findByTeamIdAndStatus).not.toHaveBeenCalled();
  });

  it('returns all invitations when status is omitted', async () => {
    (teamRepository.findByCoachId as jest.Mock).mockResolvedValue({
      id: 'team-1',
      name: 'FC Test',
    });
    (teamInvitationRepository.findByTeamIdAndStatus as jest.Mock).mockResolvedValue(
      [invitationFixture],
    );

    const result = await useCase.execute('coach-id');

    expect(teamInvitationRepository.findByTeamIdAndStatus).toHaveBeenCalledWith(
      'team-1',
      undefined,
    );
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('inv-1');
    expect(result[0].team.id).toBe('team-1');
    expect(result[0].player.id).toBe('player-1');
    expect(result[0].player.user.name).toBe('Player One');
  });

  it('passes status filter to repository', async () => {
    (teamRepository.findByCoachId as jest.Mock).mockResolvedValue({
      id: 'team-1',
      name: 'FC Test',
    });
    (teamInvitationRepository.findByTeamIdAndStatus as jest.Mock).mockResolvedValue(
      [],
    );

    await useCase.execute('coach-id', TeamInvitationStatus.ACCEPTED);

    expect(teamInvitationRepository.findByTeamIdAndStatus).toHaveBeenCalledWith(
      'team-1',
      TeamInvitationStatus.ACCEPTED,
    );
  });
});
