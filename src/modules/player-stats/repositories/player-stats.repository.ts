import { RepositoryOptions } from '../../../common/database/repository-options';
import { PlayerStats } from '../entities/player-stats.entity';

export abstract class PlayerStatsRepository {
  abstract findByPlayerId(
    playerId: string,
    options?: RepositoryOptions,
  ): Promise<PlayerStats | null>;
  abstract findByPlayerIds(
    playerIds: string[],
    options?: RepositoryOptions,
  ): Promise<PlayerStats[]>;
  abstract create(
    stats: PlayerStats,
    options?: RepositoryOptions,
  ): Promise<PlayerStats>;
  abstract save(
    stats: PlayerStats,
    options?: RepositoryOptions,
  ): Promise<PlayerStats>;
  abstract saveMany(
    stats: PlayerStats[],
    options?: RepositoryOptions,
  ): Promise<PlayerStats[]>;
}
