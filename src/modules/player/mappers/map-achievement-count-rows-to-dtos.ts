import { PlayerAchievementCountByTypeRow } from '../../player-achievement/repositories/player-achievement.repository';
import { PlayerPublicProfileAchievementTotalDto } from '../dto/player-public-profile-achievement-total.dto';

export function mapAchievementCountRowsToDtos(
  rows: PlayerAchievementCountByTypeRow[],
): PlayerPublicProfileAchievementTotalDto[] {
  return rows.map((row) => {
    const dto = new PlayerPublicProfileAchievementTotalDto();
    dto.achievementType = row.achievementType;
    dto.count = row.count;
    return dto;
  });
}
