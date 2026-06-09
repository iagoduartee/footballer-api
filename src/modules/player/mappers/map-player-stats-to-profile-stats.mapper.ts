import { PlayerStats } from '../../player-stats/entities/player-stats.entity';
import { PlayerProfileStatsDto } from '../dto/player-profile-stats.dto';

export function mapPlayerStatsToProfileStatsDto(
  stats: PlayerStats | null,
): PlayerProfileStatsDto {
  const dto = new PlayerProfileStatsDto();
  if (!stats) {
    dto.matchesPlayed = 0;
    dto.totalGoals = 0;
    dto.totalAssists = 0;
    dto.averageRating = null;
    dto.bestRating = null;
    return dto;
  }
  dto.matchesPlayed = stats.matchesPlayed;
  dto.totalGoals = stats.totalGoals;
  dto.totalAssists = stats.totalAssists;
  dto.averageRating = stats.averageRating;
  dto.bestRating = stats.bestRating;
  return dto;
}
