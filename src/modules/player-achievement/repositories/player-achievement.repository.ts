import { PlayerAchievement } from '../entities/player-achievement.entity';
import { PlayerAchievementType } from '../enums/player-achievement-type.enum';

export type PlayerAchievementCountByTypeRow = {
  achievementType: PlayerAchievementType;
  count: number;
};

export abstract class PlayerAchievementRepository {
  abstract createMany(
    achievements: PlayerAchievement[],
  ): Promise<PlayerAchievement[]>;
  abstract findByMatchId(matchId: string): Promise<PlayerAchievement[]>;
  abstract countByPlayerIdGroupByType(
    playerId: string,
  ): Promise<PlayerAchievementCountByTypeRow[]>;
}
