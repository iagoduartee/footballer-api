import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ListFeedResponseDto } from '../../feed/dto/feed-item.dto';
import { FeedItemRepository } from '../../feed/repositories/feed-item.repository';
import { mapFeedItemToDto } from '../../feed/mappers/map-feed-item-to-dto';
import { buildFeedCursor, parseFeedCursor } from '../../feed/utils/parse-feed-cursor';
import { ListPlayerFeedQueryDto } from '../dto/list-player-feed-query.dto';
import { PlayerProfileRepository } from '../repositories/player-profile.repository';

const DEFAULT_PLAYER_FEED_LIMIT = 20;

@Injectable()
export class ListPlayerFeedItemsUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly feedItemRepository: FeedItemRepository,
  ) {}

  async execute(
    playerProfileId: string,
    query: ListPlayerFeedQueryDto,
  ): Promise<ListFeedResponseDto> {
    const player = await this.playerProfileRepository.findById(playerProfileId);
    if (!player) {
      throw new NotFoundException('Player profile not found');
    }
    const limit = query.limit ?? DEFAULT_PLAYER_FEED_LIMIT;
    const parsedCursor = parseFeedCursor(query.cursor);
    if (query.cursor && !parsedCursor) {
      throw new BadRequestException('Invalid feed cursor');
    }
    const rows = await this.feedItemRepository.listPageByPlayer({
      playerId: playerProfileId,
      limit: limit + 1,
      cursorOccurredAt: parsedCursor?.occurredAt ?? null,
      cursorId: parsedCursor?.id ?? null,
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
