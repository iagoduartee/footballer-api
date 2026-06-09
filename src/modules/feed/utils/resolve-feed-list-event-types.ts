import { FeedEventType } from '../enums/feed-event-type.enum';
import { FeedListCategory } from '../enums/feed-list-category.enum';

export function resolveFeedListEventTypes(
  category: FeedListCategory | undefined,
): FeedEventType[] | null {
  if (!category || category === FeedListCategory.ALL) {
    return null;
  }
  if (category === FeedListCategory.RESULTS) {
    return [FeedEventType.MATCH_RESULT];
  }
  if (category === FeedListCategory.MVPS) {
    return [FeedEventType.MVP_EARNED];
  }
  if (category === FeedListCategory.HIGHLIGHTS) {
    return [FeedEventType.ACHIEVEMENT_UNLOCKED];
  }
  if (category === FeedListCategory.TOURNAMENTS) {
    return [
      FeedEventType.MATCH_RESULT,
      FeedEventType.TOURNAMENT_CHAMPION,
      FeedEventType.TOURNAMENT_BEST_PLAYER,
      FeedEventType.TOURNAMENT_TOP_SCORER,
      FeedEventType.TOURNAMENT_TOP_ASSIST,
    ];
  }
  return null;
}
