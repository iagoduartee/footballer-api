import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { RepositoryOptions } from '../../../common/database/repository-options';
import { getTypeOrmRepository } from '../../../common/database/typeorm-repository.util';
import { PlayerAchievement } from '../entities/player-achievement.entity';
import {
  PlayerAchievementCountByTypeRow,
  PlayerAchievementRepository,
} from './player-achievement.repository';
import { PlayerAchievementType } from '../enums/player-achievement-type.enum';

@Injectable()
export class TypeOrmPlayerAchievementRepository
  implements PlayerAchievementRepository
{
  private readonly repository: Repository<PlayerAchievement>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(PlayerAchievement);
  }

  async createMany(
    achievements: PlayerAchievement[],
    options?: RepositoryOptions,
  ): Promise<PlayerAchievement[]> {
    if (achievements.length === 0) {
      return [];
    }
    return getTypeOrmRepository(
      this.dataSource,
      PlayerAchievement,
      options,
    ).save(achievements);
  }

  async findByMatchId(
    matchId: string,
    options?: RepositoryOptions,
  ): Promise<PlayerAchievement[]> {
    return getTypeOrmRepository(this.dataSource, PlayerAchievement, options).find({
      where: { match: { id: matchId } },
      relations: ['player', 'match'],
      order: { createdAt: 'ASC' },
    });
  }

  async countByPlayerIdGroupByType(
    playerId: string,
  ): Promise<PlayerAchievementCountByTypeRow[]> {
    const rows = await this.repository
      .createQueryBuilder('achievement')
      .select('achievement.achievement_type', 'achievementType')
      .addSelect('COUNT(*)', 'count')
      .where('achievement.player_id = :playerId', { playerId })
      .groupBy('achievement.achievement_type')
      .orderBy('achievement.achievement_type', 'ASC')
      .getRawMany<{ achievementType: string; count: string }>();
    return rows.map((row) => ({
      achievementType: row.achievementType as PlayerAchievementType,
      count: Number(row.count),
    }));
  }
}
