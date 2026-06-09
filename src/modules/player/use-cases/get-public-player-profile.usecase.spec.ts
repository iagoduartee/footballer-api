import { NotFoundException } from '@nestjs/common';
import { Match } from '../../match/entities/match.entity';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { PlayerStatsRepository } from '../../player-stats/repositories/player-stats.repository';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { Team } from '../../team/entities/team.entity';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { PlayerHomeMatchResult } from '../enums/player-home-match-result.enum';
import { PlayerProfileRepository } from '../repositories/player-profile.repository';
import { GetCoachEvaluationAveragesForPlayerUseCase } from './get-coach-evaluation-averages-for-player.usecase';
import { GetPlayerAchievementTotalsUseCase } from './get-player-achievement-totals.usecase';
import { GetPlayerTournamentAwardsUseCase } from '../../tournament/use-cases/get-player-tournament-awards.usecase';
import { GetPublicPlayerProfileUseCase } from './get-public-player-profile.usecase';

describe('GetPublicPlayerProfileUseCase', () => {
  let useCase: GetPublicPlayerProfileUseCase;

  const playerProfileRepositoryMock = {
    findById: jest.fn(),
  };
  const playerProfileRepository =
    playerProfileRepositoryMock as unknown as PlayerProfileRepository;

  const teamMembershipRepositoryMock = {
    findActiveByPlayerId: jest.fn(),
  };
  const teamMembershipRepository =
    teamMembershipRepositoryMock as unknown as TeamMembershipRepository;

  const playerStatsRepositoryMock = {
    findByPlayerId: jest.fn(),
  };
  const playerStatsRepository =
    playerStatsRepositoryMock as unknown as PlayerStatsRepository;

  const matchPlayerStatRepositoryMock = {
    findRecentFinishedByPlayerIdWhereDidPlay: jest.fn(),
  };
  const matchPlayerStatRepository =
    matchPlayerStatRepositoryMock as unknown as MatchPlayerStatRepository;

  const getCoachEvaluationAveragesForPlayerUseCaseMock = {
    execute: jest.fn(),
  };
  const getCoachEvaluationAveragesForPlayerUseCase =
    getCoachEvaluationAveragesForPlayerUseCaseMock as unknown as GetCoachEvaluationAveragesForPlayerUseCase;

  const getPlayerAchievementTotalsUseCaseMock = {
    execute: jest.fn(),
  };
  const getPlayerAchievementTotalsUseCase =
    getPlayerAchievementTotalsUseCaseMock as unknown as GetPlayerAchievementTotalsUseCase;

  const getPlayerTournamentAwardsUseCaseMock = {
    execute: jest.fn(),
  };
  const getPlayerTournamentAwardsUseCase =
    getPlayerTournamentAwardsUseCaseMock as unknown as GetPlayerTournamentAwardsUseCase;

  const basePlayerProfile = {
    id: 'player-id',
    position: 'FW',
    foot: 'RIGHT',
    height: 180,
    isAvailableForOffers: true,
    user: {
      id: 'user-id',
      name: 'Player Name',
      email: 'player@test.com',
      username: null,
      birthdate: new Date('1995-01-15'),
      createdAt: null,
      city: 'São Paulo',
      state: BrazilianState.SP,
      about: 'Striker profile',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new GetPublicPlayerProfileUseCase(
      playerProfileRepository,
      teamMembershipRepository,
      playerStatsRepository,
      matchPlayerStatRepository,
      getCoachEvaluationAveragesForPlayerUseCase,
      getPlayerAchievementTotalsUseCase,
      getPlayerTournamentAwardsUseCase,
    );
    getCoachEvaluationAveragesForPlayerUseCaseMock.execute.mockResolvedValue(null);
    getPlayerAchievementTotalsUseCaseMock.execute.mockResolvedValue([]);
    getPlayerTournamentAwardsUseCaseMock.execute.mockResolvedValue([]);
    teamMembershipRepositoryMock.findActiveByPlayerId.mockResolvedValue(null);
    playerStatsRepositoryMock.findByPlayerId.mockResolvedValue(null);
    matchPlayerStatRepositoryMock.findRecentFinishedByPlayerIdWhereDidPlay.mockResolvedValue(
      [],
    );
  });

  it('throws not found when player profile does not exist', async () => {
    playerProfileRepositoryMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('player-id')).rejects.toThrow(NotFoundException);
  });

  it('returns public profile with player, stats and empty team when no membership', async () => {
    playerProfileRepositoryMock.findById.mockResolvedValue(basePlayerProfile);

    const result = await useCase.execute('player-id');

    expect(result.team).toBeNull();
    expect(result.player.id).toBe('player-id');
    expect(result.player.user.name).toBe('Player Name');
    expect(result.stats).toEqual({
      matchesPlayed: 0,
      totalGoals: 0,
      totalAssists: 0,
      averageRating: null,
      bestRating: null,
    });
    expect(result.recentMatches).toEqual([]);
    expect(result.coachEvaluationAverages).toBeNull();
    expect(result.achievementTotals).toEqual([]);
  });

  it('propagates achievement totals from dedicated use case', async () => {
    playerProfileRepositoryMock.findById.mockResolvedValue(basePlayerProfile);
    const expectedTotals = [
      { achievementType: 'MATCH_MVP', count: 3 },
      { achievementType: 'MATCH_WINNER', count: 12 },
    ];
    getPlayerAchievementTotalsUseCaseMock.execute.mockResolvedValue(
      expectedTotals,
    );

    const result = await useCase.execute('player-id');

    expect(getPlayerAchievementTotalsUseCaseMock.execute).toHaveBeenCalledWith(
      'player-id',
    );
    expect(result.achievementTotals).toEqual(expectedTotals);
  });

  it('propagates coach evaluation averages from dedicated use case', async () => {
    playerProfileRepositoryMock.findById.mockResolvedValue(basePlayerProfile);
    const expectedAverages = {
      technicalScore: 7.5,
      tacticalScore: 8,
      physicalScore: 7.2,
      teamplayScore: 8.3,
      overallScore: 7.8,
      evaluationCount: 4,
    };
    getCoachEvaluationAveragesForPlayerUseCaseMock.execute.mockResolvedValue(
      expectedAverages,
    );

    const result = await useCase.execute('player-id', 'viewer-user-id');

    expect(
      getCoachEvaluationAveragesForPlayerUseCaseMock.execute,
    ).toHaveBeenCalledWith('viewer-user-id', 'player-id');
    expect(result.coachEvaluationAverages).toEqual(expectedAverages);
  });

  it('returns team summary and match history when data exists', async () => {
    playerProfileRepositoryMock.findById.mockResolvedValue(basePlayerProfile);
    teamMembershipRepositoryMock.findActiveByPlayerId.mockResolvedValue({
      team: {
        id: 'team-1',
        name: 'Sisterhood FC',
        coach: {
          id: 'coach-1',
          user: { id: 'coach-user-1', name: 'Coach Name' },
        },
      },
    });
    playerStatsRepositoryMock.findByPlayerId.mockResolvedValue({
      playerId: 'player-id',
      matchesPlayed: 5,
      totalGoals: 3,
      totalAssists: 2,
      averageRating: 7.5,
    });
    matchPlayerStatRepositoryMock.findRecentFinishedByPlayerIdWhereDidPlay.mockResolvedValue(
      [createMatchPlayerStat()],
    );

    const result = await useCase.execute('player-id');

    expect(result.team).toEqual({
      id: 'team-1',
      name: 'Sisterhood FC',
      coach: { id: 'coach-1', name: 'Coach Name' },
    });
    expect(result.stats.averageRating).toBe(7.5);
    expect(result.recentMatches[0]).toEqual(
      expect.objectContaining({
        matchId: 'match-id',
        result: PlayerHomeMatchResult.WIN,
        goals: 2,
        assists: 1,
      }),
    );
  });
});

function createMatchPlayerStat(): MatchPlayerStat {
  const stat = new MatchPlayerStat();
  stat.match = {
    id: 'match-id',
    status: MatchStatus.FINISHED,
    matchDate: new Date('2025-03-15T18:00:00.000Z'),
    teamAScore: 3,
    teamBScore: 1,
    teamA: { id: 'team-a-id', name: 'Home FC' } as Team,
    teamB: { id: 'team-b-id', name: 'Opponent FC' } as Team,
    tournament: { id: 'tournament-id', name: 'League Cup' } as Tournament,
  } as Match;
  stat.team = { id: 'team-a-id', name: 'Home FC' } as Team;
  stat.goals = 2;
  stat.assists = 1;
  stat.isMvp = false;
  stat.systemRating = 8.9;
  return stat;
}
