import { RepositoryOptions } from '../../../common/database/repository-options';
import { PlayerAchievement } from '../entities/player-achievement.entity';
import { PlayerAchievementType } from '../enums/player-achievement-type.enum';

export type PlayerAchievementCountByTypeRow = {
  achievementType: PlayerAchievementType;
  count: number;
};

export abstract class PlayerAchievementRepository {
  abstract createMany(
    achievements: PlayerAchievement[],
    options?: RepositoryOptions,
  ): Promise<PlayerAchievement[]>;
  abstract findByMatchId(
    matchId: string,
    options?: RepositoryOptions,
  ): Promise<PlayerAchievement[]>;
  abstract countByPlayerIdGroupByType(
    playerId: string,
  ): Promise<PlayerAchievementCountByTypeRow[]>;
}
