import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Match } from '../../match/entities/match.entity';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchRepository } from '../../match/repositories/match.repository';
import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { PlayerStats } from '../../player-stats/entities/player-stats.entity';
import { PlayerStatsRepository } from '../../player-stats/repositories/player-stats.repository';
import { Team } from '../../team/entities/team.entity';
import { PlayerAchievementType } from '../enums/player-achievement-type.enum';
import { PlayerAchievementRepository } from '../repositories/player-achievement.repository';
import { CreatePlayerAchievementsForFinishedMatchUseCase } from './create-player-achievements-for-finished-match.usecase';

describe('CreatePlayerAchievementsForFinishedMatchUseCase', () => {
  let useCase: CreatePlayerAchievementsForFinishedMatchUseCase;

  const matchRepositoryMock = { findById: jest.fn() };
  const matchRepository = matchRepositoryMock as unknown as MatchRepository;

  const matchPlayerStatRepositoryMock = { findByMatchId: jest.fn() };
  const matchPlayerStatRepository =
    matchPlayerStatRepositoryMock as unknown as MatchPlayerStatRepository;

  const playerStatsRepositoryMock = {
    findByPlayerId: jest.fn(),
    findByPlayerIds: jest.fn(),
  };
  const playerStatsRepository =
    playerStatsRepositoryMock as unknown as PlayerStatsRepository;

  const playerAchievementRepositoryMock = {
    createMany: jest.fn(),
    findByMatchId: jest.fn(),
  };
  const playerAchievementRepository =
    playerAchievementRepositoryMock as unknown as PlayerAchievementRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new CreatePlayerAchievementsForFinishedMatchUseCase(
      matchRepository,
      matchPlayerStatRepository,
      playerStatsRepository,
      playerAchievementRepository,
    );
  });

  it('throws not found when match does not exist', async () => {
    matchRepositoryMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('match-id')).rejects.toThrow(NotFoundException);
  });

  it('throws bad request when match is not finished', async () => {
    matchRepositoryMock.findById.mockResolvedValue(
      createMatch({ status: MatchStatus.CREATED }),
    );

    await expect(useCase.execute('match-id')).rejects.toThrow(BadRequestException);
  });

  it('returns empty when match has no player stats', async () => {
    matchRepositoryMock.findById.mockResolvedValue(createMatch());
    matchPlayerStatRepositoryMock.findByMatchId.mockResolvedValue([]);

    const result = await useCase.execute('match-id');

    expect(result).toEqual([]);
    expect(playerAchievementRepositoryMock.createMany).not.toHaveBeenCalled();
    expect(playerAchievementRepositoryMock.findByMatchId).not.toHaveBeenCalled();
  });

  it('persists achievements using pre-match average rating', async () => {
    const match = createMatch();
    const stat = createPlayedStat({
      playerId: 'player-a-1',
      teamId: 'team-a-id',
      goals: 2,
      assists: 0,
      isMvp: true,
      systemRating: 9.2,
    });
    matchRepositoryMock.findById.mockResolvedValue(match);
    matchPlayerStatRepositoryMock.findByMatchId.mockResolvedValue([stat]);
    playerStatsRepositoryMock.findByPlayerIds.mockResolvedValue([
      createPlayerStats('player-a-1', 7),
    ]);
    playerAchievementRepositoryMock.findByMatchId.mockResolvedValue([]);
    playerAchievementRepositoryMock.createMany.mockImplementation(
      async (achievements) => achievements,
    );

    await useCase.execute('match-id');

    expect(playerStatsRepositoryMock.findByPlayerIds).toHaveBeenCalledWith(
      ['player-a-1'],
      undefined,
    );
    expect(playerAchievementRepositoryMock.createMany).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          achievementType: PlayerAchievementType.MATCH_MVP,
          value: null,
        }),
        expect.objectContaining({
          achievementType: PlayerAchievementType.ELITE_PERFORMANCE,
        }),
        expect.objectContaining({
          achievementType: PlayerAchievementType.MATCH_GOALS,
          value: 2,
        }),
        expect.objectContaining({
          achievementType: PlayerAchievementType.ABOVE_AVERAGE,
        }),
        expect.objectContaining({
          achievementType: PlayerAchievementType.MATCH_WINNER,
        }),
      ]),
      undefined,
    );
  });

  it('skips achievements that already exist for the match on replay', async () => {
    const match = createMatch();
    const stat = createPlayedStat({
      playerId: 'player-a-1',
      teamId: 'team-a-id',
      goals: 2,
      assists: 0,
      isMvp: true,
      systemRating: 9.2,
    });
    const existingAchievement = {
      player: { id: 'player-a-1' },
      match: { id: 'match-id' },
      achievementType: PlayerAchievementType.MATCH_MVP,
      value: null,
    };
    matchRepositoryMock.findById.mockResolvedValue(match);
    matchPlayerStatRepositoryMock.findByMatchId.mockResolvedValue([stat]);
    playerStatsRepositoryMock.findByPlayerIds.mockResolvedValue([
      createPlayerStats('player-a-1', 7),
    ]);
    playerAchievementRepositoryMock.findByMatchId.mockResolvedValue([
      existingAchievement,
    ]);
    playerAchievementRepositoryMock.createMany.mockImplementation(
      async (achievements) => achievements,
    );

    const result = await useCase.execute('match-id');

    expect(playerAchievementRepositoryMock.createMany).toHaveBeenCalledWith(
      expect.not.arrayContaining([
        expect.objectContaining({
          achievementType: PlayerAchievementType.MATCH_MVP,
        }),
      ]),
      undefined,
    );
    expect(result).toContain(existingAchievement);
  });
});

function createMatch(overrides: Partial<Match> = {}): Match {
  const match = new Match();
  Object.assign(match, {
    id: 'match-id',
    status: MatchStatus.FINISHED,
    teamAScore: 3,
    teamBScore: 1,
    teamA: { id: 'team-a-id' } as Team,
    teamB: { id: 'team-b-id' } as Team,
  });
  Object.assign(match, overrides);
  return match;
}

function createPlayedStat(overrides: {
  playerId: string;
  teamId: string;
  goals: number;
  assists: number;
  isMvp: boolean;
  systemRating: number;
}): MatchPlayerStat {
  const stat = new MatchPlayerStat();
  stat.match = { id: 'match-id' } as Match;
  stat.player = { id: overrides.playerId } as PlayerProfile;
  stat.team = { id: overrides.teamId } as Team;
  stat.didPlay = true;
  stat.goals = overrides.goals;
  stat.assists = overrides.assists;
  stat.yellowCards = 0;
  stat.redCards = 0;
  stat.isMvp = overrides.isMvp;
  stat.systemRating = overrides.systemRating;
  return stat;
}

function createPlayerStats(
  playerId: string,
  averageRating: number,
): PlayerStats {
  const playerStats = new PlayerStats();
  playerStats.playerId = playerId;
  playerStats.averageRating = averageRating;
  return playerStats;
}
