import { NotFoundException } from '@nestjs/common';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchEvaluationRepository } from '../../match-evaluation/repositories/match-evaluation.repository';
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

  const matchEvaluationRepository = {
    findAllByCoachProfileId: jest.fn(),
  } as unknown as MatchEvaluationRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetCoachHomeUseCase(
      coachProfileRepository,
      teamRepository,
      teamInvitationRepository,
      matchEvaluationRepository,
    );
    (matchEvaluationRepository.findAllByCoachProfileId as jest.Mock).mockResolvedValue(
      [],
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
    expect(result.matchEvaluations).toEqual([]);
    expect(teamInvitationRepository.findByTeamIdAndStatus).not.toHaveBeenCalled();
    expect(matchEvaluationRepository.findAllByCoachProfileId).toHaveBeenCalledWith(
      'coach-id',
    );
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

  it('returns match evaluations with match teams date and status', async () => {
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
    (matchEvaluationRepository.findAllByCoachProfileId as jest.Mock).mockResolvedValue(
      [
        {
          id: 'evaluation-1',
          isSubmitted: false,
          submittedAt: null,
          match: {
            id: 'match-1',
            matchDate: new Date('2026-05-20T18:00:00.000Z'),
            teamAScore: 3,
            teamBScore: 2,
            status: MatchStatus.FINISHED,
            teamA: {
              id: 'team-a-id',
              name: 'Team A',
              coach: { id: 'coach-a-id', user: { name: 'Coach A' } },
            },
            teamB: {
              id: 'team-b-id',
              name: 'Team B',
              coach: { id: 'coach-b-id', user: { name: 'Coach B' } },
            },
          },
        },
      ],
    );

    const result = await useCase.execute('coach-id');

    expect(result.matchEvaluations).toHaveLength(1);
    expect(result.matchEvaluations[0]).toEqual(
      expect.objectContaining({
        id: 'evaluation-1',
        isSubmitted: false,
        submittedAt: null,
        match: expect.objectContaining({
          id: 'match-1',
          matchDate: '2026-05-20T18:00:00.000Z',
          teamAScore: 3,
          teamBScore: 2,
          status: MatchStatus.FINISHED,
          teamA: expect.objectContaining({ id: 'team-a-id', name: 'Team A' }),
          teamB: expect.objectContaining({ id: 'team-b-id', name: 'Team B' }),
        }),
      }),
    );
  });
});
