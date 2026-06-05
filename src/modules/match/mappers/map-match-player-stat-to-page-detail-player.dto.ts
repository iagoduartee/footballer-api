import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { PlayerAchievement } from '../../player-achievement/entities/player-achievement.entity';
import { MatchPageDetailPlayerDto } from '../dto/match-page-detail-player.dto';
import { mapPlayerAchievementsToPageDetailDtos } from './map-player-achievement-to-page-detail.dto';
import { resolveMatchPlayerStatRating } from './map-match-player-stat-rating';

export function mapMatchPlayerStatToPageDetailPlayerDto(
  stat: MatchPlayerStat,
  achievements: PlayerAchievement[] = [],
): MatchPageDetailPlayerDto {
  const dto = new MatchPageDetailPlayerDto();
  dto.playerId = stat.player.id;
  dto.name = stat.player.user.name;
  dto.position = stat.player.position;
  dto.goals = stat.goals;
  dto.assists = stat.assists;
  dto.yellowCards = stat.yellowCards;
  dto.redCards = stat.redCards;
  dto.achievements = mapPlayerAchievementsToPageDetailDtos(achievements);
  const rating = resolveMatchPlayerStatRating(stat);
  if (rating != null) {
    dto.rating = rating;
  }
  return dto;
}
