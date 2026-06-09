import { FeedEventType } from '../enums/feed-event-type.enum';

export function buildFeedSourceKey(input: {
  eventType: FeedEventType;
  matchId?: string;
  playerId?: string;
  tournamentId?: string;
  suffix?: string;
}): string {
  const parts: string[] = [input.eventType];
  if (input.matchId) {
    parts.push(`match:${input.matchId}`);
  }
  if (input.playerId) {
    parts.push(`player:${input.playerId}`);
  }
  if (input.suffix) {
    parts.push(input.suffix);
  }
  if (input.tournamentId) {
    parts.push(`tournament:${input.tournamentId}`);
  }
  return parts.join(':');
}
