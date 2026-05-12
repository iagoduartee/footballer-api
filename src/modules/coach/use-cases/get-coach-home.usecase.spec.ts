import { NotFoundException } from '@nestjs/common';
import { TeamInvitationStatus } from '../../team-invitation/enums/team-invitation-status.enum';
import { TeamInvitationRepository } from '../../team-invitation/repositories/team-invitation.repository';
import { TeamRepository } from '../../team/repositories/team.repository';
import { CoachProfileRepository } from '../repositories/coach-profile.repository';
import { GetCoachHomeUseCase } from './get-coach-home.usecase';

describe('GetCoachHomeUseCase', () => {
  let useCase: GetCoachHomeUseCase;

  const coachProfileRepository = {
    findById: jest.fn(),
  } as unknown as CoachProfileRepository;

  const teamRepository = {
    findByCoachId: jest.fn(),
  } as unknown as TeamRepository;

  const teamInvitationRepository = {
    findByTeamIdAndStatus: jest.fn(),
  } as unknown as TeamInvitationRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetCoachHomeUseCase(
      coachProfileRepository,
      teamRepository,
      teamInvitationRepository,
    );
  });

  it('throws not found when coach profile does not exist', async () => {
    (coachProfileRepository.findById as jest.Mock).mockResolvedValue(null);

    await expect(useCase.execute('coach-id')).rejects.toThrow(NotFoundException);
  });

  it('returns team null when coach has no team', async () => {
    (coachProfileRepository.findById as jest.Mock).mockResolvedValue({
      id: 'coach-id',
      licenseLevel: null,
      isAvailableForOffers: true,
      user: {
        id: 'user-id',
        name: 'Coach Name',
        email: 'coach@test.com',
        username: null,
        birthdate: new Date('1980-03-01'),
        createdAt: null,
      },
    });
    (teamRepository.findByCoachId as jest.Mock).mockResolvedValue(null);

    const result = await useCase.execute('coach-id');

    expect(result.team).toBeNull();
    expect(result.coach.id).toBe('coach-id');
    expect(teamInvitationRepository.findByTeamIdAndStatus).not.toHaveBeenCalled();
  });

  it('returns team with pending invites when team exists', async () => {
    (coachProfileRepository.findById as jest.Mock).mockResolvedValue({
      id: 'coach-id',
      licenseLevel: null,
      isAvailableForOffers: true,
      user: {
        id: 'user-id',
        name: 'Coach Name',
        email: 'coach@test.com',
        username: null,
        birthdate: new Date('1980-03-01'),
        createdAt: null,
      },
    });
    (teamRepository.findByCoachId as jest.Mock).mockResolvedValue({
      id: 'team-1',
      name: 'FC Test',
    });
    (teamInvitationRepository.findByTeamIdAndStatus as jest.Mock).mockResolvedValue(
      [
        {
          id: 'inv-1',
          status: TeamInvitationStatus.PENDING,
          createdAt: new Date(),
          respondedAt: null,
          message: 'Join us',
          player: {
            id: 'player-1',
            position: 'FW',
            user: { name: 'Player One' },
          },
        },
      ],
    );

    const result = await useCase.execute('coach-id');

    expect(result.team?.id).toBe('team-1');
    expect(result.team?.name).toBe('FC Test');
    expect(result.team?.pendingInvites[0].playerName).toBe('Player One');
    expect(result.team?.pendingInvites[0].position).toBe('FW');
    expect(teamInvitationRepository.findByTeamIdAndStatus).toHaveBeenCalledWith(
      'team-1',
      TeamInvitationStatus.PENDING,
    );
  });
});
