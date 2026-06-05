import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { PlayerAchievement } from '../../player-achievement/entities/player-achievement.entity';
import { MatchPageDetailMyPlayerDto } from '../dto/match-page-detail-my-player.dto';
import { mapPlayerAchievementsToPageDetailDtos } from './map-player-achievement-to-page-detail.dto';
import { resolveMatchPlayerStatRating } from './map-match-player-stat-rating';

export function mapMatchPlayerStatToPageDetailMyPlayerDto(
  stat: MatchPlayerStat,
  achievements: PlayerAchievement[] = [],
): MatchPageDetailMyPlayerDto {
  const dto = new MatchPageDetailMyPlayerDto();
  dto.name = stat.player.user.name;
  dto.teamId = stat.team.id;
  dto.teamName = stat.team.name;
  dto.achievements = mapPlayerAchievementsToPageDetailDtos(achievements);
  const rating = resolveMatchPlayerStatRating(stat);
  if (rating != null) {
    dto.rating = rating;
  }
  return dto;
}
