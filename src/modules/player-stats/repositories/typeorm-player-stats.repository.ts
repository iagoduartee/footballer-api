import { Injectable } from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import { RepositoryOptions } from '../../../common/database/repository-options';
import { getTypeOrmRepository } from '../../../common/database/typeorm-repository.util';
import { PlayerStats } from '../entities/player-stats.entity';
import { PlayerStatsRepository } from './player-stats.repository';

@Injectable()
export class TypeOrmPlayerStatsRepository implements PlayerStatsRepository {
  constructor(private readonly dataSource: DataSource) {}

  async findByPlayerId(
    playerId: string,
    options?: RepositoryOptions,
  ): Promise<PlayerStats | null> {
    return getTypeOrmRepository(this.dataSource, PlayerStats, options).findOne({
      where: { playerId },
      relations: ['player'],
    });
  }

  async findByPlayerIds(
    playerIds: string[],
    options?: RepositoryOptions,
  ): Promise<PlayerStats[]> {
    if (playerIds.length === 0) {
      return [];
    }
    return getTypeOrmRepository(this.dataSource, PlayerStats, options).find({
      where: { playerId: In(playerIds) },
      relations: ['player'],
    });
  }

  async create(
    stats: PlayerStats,
    options?: RepositoryOptions,
  ): Promise<PlayerStats> {
    return getTypeOrmRepository(this.dataSource, PlayerStats, options).save(
      stats,
    );
  }

  async save(
    stats: PlayerStats,
    options?: RepositoryOptions,
  ): Promise<PlayerStats> {
    return getTypeOrmRepository(this.dataSource, PlayerStats, options).save(
      stats,
    );
  }

  async saveMany(
    stats: PlayerStats[],
    options?: RepositoryOptions,
  ): Promise<PlayerStats[]> {
    if (stats.length === 0) {
      return [];
    }
    return getTypeOrmRepository(this.dataSource, PlayerStats, options).save(
      stats,
    );
  }
}
