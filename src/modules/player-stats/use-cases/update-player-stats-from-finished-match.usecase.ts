import { Injectable } from '@nestjs/common';
import { FinalizeMatchPersistenceOptions } from '../../match/types/finalize-match-persistence-options';
import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { PlayerStats } from '../entities/player-stats.entity';
import { PlayerStatsRepository } from '../repositories/player-stats.repository';
import { computeAverageRating } from '../utils/compute-average-rating';

@Injectable()
export class UpdatePlayerStatsFromFinishedMatchUseCase {
  constructor(private readonly playerStatsRepository: PlayerStatsRepository) {}

  async execute(
    stats: MatchPlayerStat[],
    options?: FinalizeMatchPersistenceOptions,
  ): Promise<void> {
    const statsToApply = stats.filter((stat) => stat.didPlay);
    if (statsToApply.length === 0) {
      return;
    }
    const playerIds = [...new Set(statsToApply.map((stat) => stat.player.id))];
    const existingStats = await this.playerStatsRepository.findByPlayerIds(
      playerIds,
      options,
    );
    const statsByPlayerId = new Map(
      existingStats.map((playerStats) => [playerStats.playerId, playerStats]),
    );
    const toSave: PlayerStats[] = [];
    for (const stat of statsToApply) {
      const playerId = stat.player.id;
      const playerStats =
        statsByPlayerId.get(playerId) ?? this.createEmptyStats(playerId);
      this.applyStatToPlayer(playerStats, stat);
      toSave.push(playerStats);
    }
    await this.playerStatsRepository.saveMany(toSave, options);
  }

  private applyStatToPlayer(
    playerStats: PlayerStats,
    stat: MatchPlayerStat,
  ): void {
    playerStats.totalGoals += stat.goals;
    playerStats.totalAssists += stat.assists;
    playerStats.matchesPlayed += 1;
    if (stat.systemRating !== null) {
      playerStats.ratingSum += stat.systemRating;
      playerStats.ratingCount += 1;
      if (
        playerStats.bestRating == null ||
        stat.systemRating > playerStats.bestRating
      ) {
        playerStats.bestRating = stat.systemRating;
      }
    }
    playerStats.averageRating = computeAverageRating(
      playerStats.ratingSum,
      playerStats.ratingCount,
    );
    playerStats.lastUpdatedAt = new Date();
  }

  private createEmptyStats(playerId: string): PlayerStats {
    const playerStats = new PlayerStats();
    playerStats.playerId = playerId;
    playerStats.player = { id: playerId } as PlayerStats['player'];
    playerStats.totalGoals = 0;
    playerStats.totalAssists = 0;
    playerStats.matchesPlayed = 0;
    playerStats.ratingSum = 0;
    playerStats.ratingCount = 0;
    playerStats.averageRating = null;
    playerStats.bestRating = null;
    playerStats.scoutingScore = null;
    playerStats.lastUpdatedAt = null;
    return playerStats;
  }
}
