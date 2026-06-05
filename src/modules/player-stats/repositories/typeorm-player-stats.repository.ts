import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { PlayerStats } from '../entities/player-stats.entity';
import { PlayerStatsRepository } from './player-stats.repository';

@Injectable()
export class TypeOrmPlayerStatsRepository implements PlayerStatsRepository {
  private readonly repository: Repository<PlayerStats>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(PlayerStats);
  }

  async findByPlayerId(playerId: string): Promise<PlayerStats | null> {
    return this.repository.findOne({
      where: { playerId },
      relations: ['player'],
    });
  }

  async create(stats: PlayerStats): Promise<PlayerStats> {
    return this.repository.save(stats);
  }

  async save(stats: PlayerStats): Promise<PlayerStats> {
    return this.repository.save(stats);
  }
}
