import { BadRequestException, Injectable } from '@nestjs/common';
import { ListFeedResponseDto } from '../dto/feed-item.dto';
import { ListFeedQueryDto } from '../dto/list-feed-query.dto';
import { FeedItemRepository } from '../repositories/feed-item.repository';
import { mapFeedItemToDto } from '../mappers/map-feed-item-to-dto';
import { buildFeedCursor, parseFeedCursor } from '../utils/parse-feed-cursor';
import { resolveFeedListEventTypes } from '../utils/resolve-feed-list-event-types';

const DEFAULT_FEED_LIMIT = 20;

@Injectable()
export class ListFeedItemsUseCase {
  constructor(private readonly feedItemRepository: FeedItemRepository) {}

  async execute(query: ListFeedQueryDto): Promise<ListFeedResponseDto> {
    const limit = query.limit ?? DEFAULT_FEED_LIMIT;
    const parsedCursor = parseFeedCursor(query.cursor);
    if (query.cursor && !parsedCursor) {
      throw new BadRequestException('Invalid feed cursor');
    }
    const rows = await this.feedItemRepository.listPage({
      limit: limit + 1,
      cursorOccurredAt: parsedCursor?.occurredAt ?? null,
      cursorId: parsedCursor?.id ?? null,
      eventTypes: resolveFeedListEventTypes(query.category),
      excludeLowPriority: true,
    });
    const hasMore = rows.length > limit;
    const pageItems = hasMore ? rows.slice(0, limit) : rows;
    const response = new ListFeedResponseDto();
    response.items = pageItems.map((item) => mapFeedItemToDto(item));
    const lastItem = pageItems.at(-1);
    response.nextCursor =
      hasMore && lastItem
        ? buildFeedCursor({ occurredAt: lastItem.occurredAt, id: lastItem.id })
        : null;
    return response;
  }
}
