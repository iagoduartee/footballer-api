import { NotFoundException } from '@nestjs/common';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { TeamInvitationStatus } from '../../team-invitation/enums/team-invitation-status.enum';
import { TeamInvitationRepository } from '../../team-invitation/repositories/team-invitation.repository';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { PlayerHomeMatchResult } from '../enums/player-home-match-result.enum';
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

  const matchPlayerStatRepository = {
    findRecentFinishedByPlayerIdWhereDidPlay: jest.fn(),
  } as unknown as MatchPlayerStatRepository;

  const playerProfile = {
    id: 'player-id',
    position: 'MID',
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
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (
      matchPlayerStatRepository.findRecentFinishedByPlayerIdWhereDidPlay as jest.Mock
    ).mockResolvedValue([]);
    useCase = new GetPlayerHomeUseCase(
      playerProfileRepository,
      teamMembershipRepository,
      teamInvitationRepository,
      matchPlayerStatRepository,
    );
  });

  it('throws not found when player profile does not exist', async () => {
    (playerProfileRepository.findById as jest.Mock).mockResolvedValue(null);

    await expect(useCase.execute('player-id')).rejects.toThrow(NotFoundException);
  });

  it('returns empty match history and zero stats when player has no finished matches', async () => {
    (playerProfileRepository.findById as jest.Mock).mockResolvedValue(
      playerProfile,
    );
    (teamMembershipRepository.findActiveByPlayerId as jest.Mock).mockResolvedValue(
      null,
    );
    (teamInvitationRepository.findByPlayerAndStatus as jest.Mock).mockResolvedValue(
      [],
    );

    const result = await useCase.execute('player-id');

    expect(
      matchPlayerStatRepository.findRecentFinishedByPlayerIdWhereDidPlay,
    ).toHaveBeenCalledWith('player-id', 10);
    expect(result.team).toBeNull();
    expect(result.pendingInvites).toEqual([]);
    expect(result.statsLast5Matches).toEqual({
      goals: 0,
      assists: 0,
      matchCount: 0,
      averageSystemRating: null,
    });
    expect(result.recentMatches).toEqual([]);
  });

  it('includes invite team coach summary in pending invites', async () => {
    (playerProfileRepository.findById as jest.Mock).mockResolvedValue(
      playerProfile,
    );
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
          player: playerProfile,
        },
      ],
    );

    const result = await useCase.execute('player-id');

    expect(result.pendingInvites[0].team.coach).toEqual({
      id: 'coach-1',
      name: 'Coach Name',
    });
  });

  it('returns recent matches and aggregates stats from the last five', async () => {
    (playerProfileRepository.findById as jest.Mock).mockResolvedValue(
      playerProfile,
    );
    (teamMembershipRepository.findActiveByPlayerId as jest.Mock).mockResolvedValue(
      null,
    );
    (teamInvitationRepository.findByPlayerAndStatus as jest.Mock).mockResolvedValue(
      [],
    );
    (
      matchPlayerStatRepository.findRecentFinishedByPlayerIdWhereDidPlay as jest.Mock
    ).mockResolvedValue([
      createRecentStat({
        matchId: 'match-1',
        matchDate: new Date('2026-04-20T15:00:00.000Z'),
        goals: 1,
        assists: 2,
        systemRating: 7.2,
      }),
      createRecentStat({
        matchId: 'match-2',
        matchDate: new Date('2026-04-10T15:00:00.000Z'),
        goals: 0,
        assists: 1,
        systemRating: 6.0,
      }),
      createRecentStat({
        matchId: 'match-3',
        matchDate: new Date('2026-04-01T15:00:00.000Z'),
        goals: 2,
        assists: 0,
        systemRating: 8.1,
      }),
      createRecentStat({
        matchId: 'match-4',
        matchDate: new Date('2026-03-20T15:00:00.000Z'),
        goals: 1,
        assists: 1,
        systemRating: 6.5,
      }),
      createRecentStat({
        matchId: 'match-5',
        matchDate: new Date('2026-03-10T15:00:00.000Z'),
        goals: 0,
        assists: 0,
        systemRating: 6.0,
      }),
      createRecentStat({
        matchId: 'match-6',
        matchDate: new Date('2026-03-01T15:00:00.000Z'),
        goals: 5,
        assists: 5,
        systemRating: 10.0,
      }),
    ]);

    const result = await useCase.execute('player-id');

    expect(result.statsLast5Matches).toEqual({
      goals: 4,
      assists: 4,
      matchCount: 5,
      averageSystemRating: 6.8,
    });
    expect(result.recentMatches).toHaveLength(6);
    expect(result.recentMatches[0]).toEqual(
      expect.objectContaining({
        matchId: 'match-1',
        matchDate: '2026-04-20T15:00:00.000Z',
        opponent: { id: 'team-b-id', name: 'SL Benfica' },
        isHome: true,
        tournament: { id: 'tournament-id', name: 'Liga Portugal' },
        result: PlayerHomeMatchResult.WIN,
        playerTeamScore: 2,
        opponentScore: 1,
        position: 'MID',
        goals: 1,
        assists: 2,
        yellowCards: 0,
        redCards: 0,
        isMvp: false,
        systemRating: 7.2,
      }),
    );
  });
});

function createRecentStat(overrides: {
  matchId: string;
  matchDate: Date;
  goals: number;
  assists: number;
  systemRating?: number | null;
}): {
  id: string;
  team: { id: string };
  didPlay: boolean;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  isMvp: boolean;
  systemRating: number | null;
  match: {
    id: string;
    matchDate: Date;
    status: MatchStatus;
    teamAScore: number;
    teamBScore: number;
    teamA: { id: string; name: string };
    teamB: { id: string; name: string };
    tournament: { id: string; name: string };
  };
} {
  return {
    id: `stat-${overrides.matchId}`,
    team: { id: 'team-a-id' },
    didPlay: true,
    goals: overrides.goals,
    assists: overrides.assists,
    yellowCards: 0,
    redCards: 0,
    isMvp: false,
    systemRating: overrides.systemRating ?? null,
    match: {
      id: overrides.matchId,
      matchDate: overrides.matchDate,
      status: MatchStatus.FINISHED,
      teamAScore: 2,
      teamBScore: 1,
      teamA: { id: 'team-a-id', name: 'FC Porto' },
      teamB: { id: 'team-b-id', name: 'SL Benfica' },
      tournament: { id: 'tournament-id', name: 'Liga Portugal' },
    },
  };
}
