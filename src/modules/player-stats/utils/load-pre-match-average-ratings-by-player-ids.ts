import { RepositoryOptions } from '../../../common/database/repository-options';
import { PlayerStatsRepository } from '../repositories/player-stats.repository';

export async function loadPreMatchAverageRatingsByPlayerIds(
  playerStatsRepository: PlayerStatsRepository,
  playerIds: string[],
  options?: RepositoryOptions,
): Promise<Map<string, number | null>> {
  const uniquePlayerIds = [...new Set(playerIds)];
  if (uniquePlayerIds.length === 0) {
    return new Map();
  }
  const rows = await playerStatsRepository.findByPlayerIds(
    uniquePlayerIds,
    options,
  );
  const ratings = new Map<string, number | null>(
    uniquePlayerIds.map((playerId) => [playerId, null]),
  );
  for (const row of rows) {
    ratings.set(row.playerId, row.averageRating ?? null);
  }
  return ratings;
}
