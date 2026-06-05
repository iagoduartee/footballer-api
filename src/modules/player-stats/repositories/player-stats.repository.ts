import { PlayerStats } from '../entities/player-stats.entity';

export abstract class PlayerStatsRepository {
  abstract findByPlayerId(playerId: string): Promise<PlayerStats | null>;
  abstract create(stats: PlayerStats): Promise<PlayerStats>;
  abstract save(stats: PlayerStats): Promise<PlayerStats>;
}
