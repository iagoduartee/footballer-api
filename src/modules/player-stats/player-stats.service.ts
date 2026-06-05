import { Injectable } from '@nestjs/common';
import { PlayerStats } from './entities/player-stats.entity';
import { PlayerStatsRepository } from './repositories/player-stats.repository';

@Injectable()
export class PlayerStatsService {
  constructor(private readonly playerStatsRepository: PlayerStatsRepository) {}

  async findByPlayerId(playerId: string): Promise<PlayerStats | null> {
    return this.playerStatsRepository.findByPlayerId(playerId);
  }
}
