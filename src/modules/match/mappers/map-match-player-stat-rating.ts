import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';

export function resolveMatchPlayerStatRating(
  stat: MatchPlayerStat,
): number | undefined {
  if (!stat.didPlay || stat.systemRating == null) {
    return undefined;
  }
  return stat.systemRating;
}
