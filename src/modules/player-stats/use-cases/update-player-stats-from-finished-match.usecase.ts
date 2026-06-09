import { Injectable } from '@nestjs/common';
import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { PlayerStats } from '../entities/player-stats.entity';
import { PlayerStatsRepository } from '../repositories/player-stats.repository';
import { computeAverageRating } from '../utils/compute-average-rating';

@Injectable()
export class UpdatePlayerStatsFromFinishedMatchUseCase {
  constructor(private readonly playerStatsRepository: PlayerStatsRepository) {}

  async execute(stats: MatchPlayerStat[]): Promise<void> {
    const statsToApply = stats.filter((stat) => stat.didPlay);
    for (const stat of statsToApply) {
      await this.applyStatToPlayer(stat);
    }
  }

  private async applyStatToPlayer(stat: MatchPlayerStat): Promise<void> {
    const playerId = stat.player.id;
    let playerStats = await this.playerStatsRepository.findByPlayerId(playerId);
    if (!playerStats) {
      playerStats = this.createEmptyStats(playerId);
    }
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
    await this.playerStatsRepository.save(playerStats);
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
