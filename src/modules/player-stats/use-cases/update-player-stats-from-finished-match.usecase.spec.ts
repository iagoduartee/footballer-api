import { Match } from '../../match/entities/match.entity';
import { PlayerProfile } from '../../player/entities/player-profile.entity';
import { Team } from '../../team/entities/team.entity';
import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { PlayerStats } from '../entities/player-stats.entity';
import { PlayerStatsRepository } from '../repositories/player-stats.repository';
import { UpdatePlayerStatsFromFinishedMatchUseCase } from './update-player-stats-from-finished-match.usecase';

describe('UpdatePlayerStatsFromFinishedMatchUseCase', () => {
  let useCase: UpdatePlayerStatsFromFinishedMatchUseCase;

  const playerStatsRepositoryMock = {
    findByPlayerIds: jest.fn(),
    saveMany: jest.fn(),
  };
  const playerStatsRepository =
    playerStatsRepositoryMock as unknown as PlayerStatsRepository;

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new UpdatePlayerStatsFromFinishedMatchUseCase(
      playerStatsRepository,
    );
    playerStatsRepositoryMock.saveMany.mockImplementation(
      async (stats: PlayerStats[]) => stats,
    );
  });

  it('skips players who did not play', async () => {
    await useCase.execute([createMatchPlayerStat({ didPlay: false })]);

    expect(playerStatsRepositoryMock.findByPlayerIds).not.toHaveBeenCalled();
    expect(playerStatsRepositoryMock.saveMany).not.toHaveBeenCalled();
  });

  it('creates player stats when none exist and increments aggregates', async () => {
    playerStatsRepositoryMock.findByPlayerIds.mockResolvedValue([]);
    const inputStat = createMatchPlayerStat({
      playerId: 'player-1',
      didPlay: true,
      goals: 2,
      assists: 1,
      systemRating: 8.9,
    });

    await useCase.execute([inputStat]);

    expect(playerStatsRepositoryMock.saveMany).toHaveBeenCalledWith(
      [
        expect.objectContaining({
          playerId: 'player-1',
          totalGoals: 2,
          totalAssists: 1,
          matchesPlayed: 1,
          ratingSum: 8.9,
          ratingCount: 1,
          averageRating: 8.9,
          bestRating: 8.9,
          lastUpdatedAt: expect.any(Date),
        }),
      ],
      undefined,
    );
  });

  it('updates best rating when a higher system rating is recorded', async () => {
    const existingStats = createPlayerStats({
      playerId: 'player-1',
      bestRating: 8.2,
    });
    playerStatsRepositoryMock.findByPlayerIds.mockResolvedValue([existingStats]);
    const inputStat = createMatchPlayerStat({
      playerId: 'player-1',
      didPlay: true,
      systemRating: 9.4,
    });

    await useCase.execute([inputStat]);

    expect(playerStatsRepositoryMock.saveMany).toHaveBeenCalledWith(
      [
        expect.objectContaining({
          bestRating: 9.4,
        }),
      ],
      undefined,
    );
  });

  it('increments existing player stats', async () => {
    const existingStats = createPlayerStats({
      playerId: 'player-1',
      totalGoals: 5,
      totalAssists: 2,
      matchesPlayed: 3,
      ratingSum: 24,
      ratingCount: 3,
      averageRating: 8,
    });
    playerStatsRepositoryMock.findByPlayerIds.mockResolvedValue([existingStats]);
    const inputStat = createMatchPlayerStat({
      playerId: 'player-1',
      didPlay: true,
      goals: 1,
      assists: 0,
      systemRating: 7.5,
    });

    await useCase.execute([inputStat]);

    expect(playerStatsRepositoryMock.saveMany).toHaveBeenCalledWith(
      [
        expect.objectContaining({
          totalGoals: 6,
          totalAssists: 2,
          matchesPlayed: 4,
          ratingSum: 31.5,
          ratingCount: 4,
          averageRating: 7.9,
        }),
      ],
      undefined,
    );
  });

  it('does not increment rating when system rating is null', async () => {
    playerStatsRepositoryMock.findByPlayerIds.mockResolvedValue([]);
    const inputStat = createMatchPlayerStat({
      playerId: 'player-1',
      didPlay: true,
      goals: 0,
      assists: 0,
      systemRating: null,
    });

    await useCase.execute([inputStat]);

    expect(playerStatsRepositoryMock.saveMany).toHaveBeenCalledWith(
      [
        expect.objectContaining({
          matchesPlayed: 1,
          ratingSum: 0,
          ratingCount: 0,
          averageRating: null,
        }),
      ],
      undefined,
    );
  });
});

function createMatchPlayerStat(
  overrides: Partial<{
    playerId: string;
    didPlay: boolean;
    goals: number;
    assists: number;
    systemRating: number | null;
  }> = {},
): MatchPlayerStat {
  const stat = new MatchPlayerStat();
  stat.match = { id: 'match-id' } as Match;
  stat.player = { id: overrides.playerId ?? 'player-id' } as PlayerProfile;
  stat.team = { id: 'team-id' } as Team;
  stat.didPlay = overrides.didPlay ?? false;
  stat.goals = overrides.goals ?? 0;
  stat.assists = overrides.assists ?? 0;
  stat.systemRating = overrides.systemRating ?? null;
  return stat;
}

function createPlayerStats(
  overrides: Partial<PlayerStats> = {},
): PlayerStats {
  const stats = new PlayerStats();
  stats.playerId = overrides.playerId ?? 'player-id';
  stats.player = { id: stats.playerId } as PlayerProfile;
  stats.totalGoals = overrides.totalGoals ?? 0;
  stats.totalAssists = overrides.totalAssists ?? 0;
  stats.matchesPlayed = overrides.matchesPlayed ?? 0;
  stats.ratingSum = overrides.ratingSum ?? 0;
  stats.ratingCount = overrides.ratingCount ?? 0;
  stats.averageRating = overrides.averageRating ?? null;
  stats.bestRating = overrides.bestRating ?? null;
  stats.scoutingScore = overrides.scoutingScore ?? null;
  stats.lastUpdatedAt = overrides.lastUpdatedAt ?? null;
  return stats;
}
