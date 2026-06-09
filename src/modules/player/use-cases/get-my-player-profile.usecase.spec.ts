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
import { GetPlayerTournamentAwardsUseCase } from '../../tournament/use-cases/get-player-tournament-awards.usecase';
import { GetMyPlayerProfileUseCase } from './get-my-player-profile.usecase';
import { GetPlayerAchievementTotalsUseCase } from './get-player-achievement-totals.usecase';

describe('GetMyPlayerProfileUseCase', () => {
  let useCase: GetMyPlayerProfileUseCase;

  const playerProfileRepositoryMock = {
    findById: jest.fn(),
    findByUserId: jest.fn(),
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
    useCase = new GetMyPlayerProfileUseCase(
      playerProfileRepository,
      teamMembershipRepository,
      playerStatsRepository,
      matchPlayerStatRepository,
      getPlayerAchievementTotalsUseCase,
      getPlayerTournamentAwardsUseCase,
    );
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

  it('returns null team when player has no active membership', async () => {
    playerProfileRepositoryMock.findById.mockResolvedValue(basePlayerProfile);

    const result = await useCase.execute('player-id');

    expect(result.team).toBeNull();
    expect(result.player.id).toBe('player-id');
    expect(result.player.user.name).toBe('Player Name');
    expect(result.player.user.city).toBe('São Paulo');
    expect(result.player.user.state).toBe(BrazilianState.SP);
    expect(result.player.user.about).toBe('Striker profile');
    expect(result.achievementTotals).toEqual([]);
  });

  it('propagates achievement totals from dedicated use case', async () => {
    playerProfileRepositoryMock.findById.mockResolvedValue(basePlayerProfile);
    const expectedTotals = [
      { achievementType: 'MATCH_MVP', count: 2 },
      { achievementType: 'MATCH_WINNER', count: 10 },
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

  it('returns team summary when player has active membership', async () => {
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

    const result = await useCase.execute('player-id');

    expect(result.team).toEqual({
      id: 'team-1',
      name: 'Sisterhood FC',
      coach: { id: 'coach-1', name: 'Coach Name' },
    });
  });

  it('returns zero stats when player_stats row does not exist', async () => {
    playerProfileRepositoryMock.findById.mockResolvedValue(basePlayerProfile);

    const result = await useCase.execute('player-id');

    expect(result.stats).toEqual({
      matchesPlayed: 0,
      totalGoals: 0,
      totalAssists: 0,
      averageRating: null,
      bestRating: null,
    });
  });

  it('returns mapped stats when player_stats row exists', async () => {
    playerProfileRepositoryMock.findById.mockResolvedValue(basePlayerProfile);
    playerStatsRepositoryMock.findByPlayerId.mockResolvedValue({
      playerId: 'player-id',
      matchesPlayed: 12,
      totalGoals: 8,
      totalAssists: 5,
      averageRating: 7.8,
      bestRating: 9.1,
    });

    const result = await useCase.execute('player-id');

    expect(result.stats).toEqual({
      matchesPlayed: 12,
      totalGoals: 8,
      totalAssists: 5,
      averageRating: 7.8,
      bestRating: 9.1,
    });
  });

  it('returns recent matches mapped from finished match player stats', async () => {
    playerProfileRepositoryMock.findById.mockResolvedValue(basePlayerProfile);
    matchPlayerStatRepositoryMock.findRecentFinishedByPlayerIdWhereDidPlay.mockResolvedValue(
      [createMatchPlayerStat()],
    );

    const result = await useCase.execute('player-id');

    expect(
      matchPlayerStatRepositoryMock.findRecentFinishedByPlayerIdWhereDidPlay,
    ).toHaveBeenCalledWith('player-id', 15);
    expect(result.recentMatches).toHaveLength(1);
    expect(result.recentMatches[0]).toEqual(
      expect.objectContaining({
        matchId: 'match-id',
        matchDate: '2025-03-15T18:00:00.000Z',
        opponent: { id: 'team-b-id', name: 'Opponent FC' },
        tournament: { id: 'tournament-id', name: 'League Cup' },
        result: PlayerHomeMatchResult.WIN,
        playerTeamScore: 3,
        opponentScore: 1,
        goals: 2,
        assists: 1,
        isMvp: false,
        systemRating: 8.9,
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
