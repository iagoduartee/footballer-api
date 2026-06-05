import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { MatchPageDetailMvpDto } from '../dto/match-page-detail-mvp.dto';
import { resolveMatchPlayerStatRating } from './map-match-player-stat-rating';

export function mapMatchPlayerStatToPageDetailMvpDto(
  stat: MatchPlayerStat,
): MatchPageDetailMvpDto {
  const dto = new MatchPageDetailMvpDto();
  dto.playerId = stat.player.id;
  dto.name = stat.player.user.name;
  dto.position = stat.player.position;
  dto.teamId = stat.team.id;
  dto.teamName = stat.team.name;
  dto.goals = stat.goals;
  dto.assists = stat.assists;
  const rating = resolveMatchPlayerStatRating(stat);
  if (rating != null) {
    dto.rating = rating;
  }
  return dto;
}
