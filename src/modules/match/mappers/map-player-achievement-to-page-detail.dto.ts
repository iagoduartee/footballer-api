import { PlayerAchievement } from '../../player-achievement/entities/player-achievement.entity';
import { MatchPageDetailPlayerAchievementDto } from '../dto/match-page-detail-player-achievement.dto';

export function mapPlayerAchievementToPageDetailDto(
  achievement: PlayerAchievement,
): MatchPageDetailPlayerAchievementDto {
  const dto = new MatchPageDetailPlayerAchievementDto();
  dto.achievementType = achievement.achievementType;
  dto.value = achievement.value;
  return dto;
}

export function mapPlayerAchievementsToPageDetailDtos(
  achievements: PlayerAchievement[],
): MatchPageDetailPlayerAchievementDto[] {
  return achievements.map((achievement) =>
    mapPlayerAchievementToPageDetailDto(achievement),
  );
}
