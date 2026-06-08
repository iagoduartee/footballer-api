import { FeedItem } from '../entities/feed-item.entity';
import { FeedItemDto } from '../dto/feed-item.dto';
import { resolveFeedPlayerName } from '../utils/resolve-feed-player-name';

export function mapFeedItemToDto(item: FeedItem): FeedItemDto {
  const dto = new FeedItemDto();
  dto.id = item.id;
  dto.eventType = item.eventType;
  dto.priority = item.priority;
  dto.occurredAt = item.occurredAt.toISOString();
  dto.actorPlayer = item.player
    ? { id: item.player.id, name: resolveFeedPlayerName(item.player) }
    : null;
  dto.actorTeam = item.team ? { id: item.team.id, name: item.team.name } : null;
  dto.relatedMatch = item.match ? { id: item.match.id } : null;
  dto.payload = item.payload;
  return dto;
}
