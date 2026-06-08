import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { PlayerHomeMatchResult } from '../../player/enums/player-home-match-result.enum';
import { resolvePlayerMatchContext } from '../../player/utils/player-home-match-stats';

export function computeWinningStreak(stats: MatchPlayerStat[]): number {
  let streak = 0;
  for (const stat of stats) {
    const context = resolvePlayerMatchContext(stat);
    if (context.result !== PlayerHomeMatchResult.WIN) {
      break;
    }
    streak += 1;
  }
  return streak;
}
