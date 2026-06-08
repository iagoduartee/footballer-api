import { FeedEventPriority } from '../enums/feed-event-priority.enum';
import { FeedEventType } from '../enums/feed-event-type.enum';

export class FeedActorPlayerDto {
  id: string;
  name: string;
}

export class FeedActorTeamDto {
  id: string;
  name: string;
}

export class FeedRelatedMatchDto {
  id: string;
}

export class FeedItemDto {
  id: string;
  eventType: FeedEventType;
  priority: FeedEventPriority;
  occurredAt: string;
  actorPlayer: FeedActorPlayerDto | null;
  actorTeam: FeedActorTeamDto | null;
  relatedMatch: FeedRelatedMatchDto | null;
  payload: Record<string, unknown>;
}

export class ListFeedResponseDto {
  items: FeedItemDto[];
  nextCursor: string | null;
}
