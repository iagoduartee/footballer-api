import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ListFeedResponseDto } from '../../feed/dto/feed-item.dto';
import { FeedItemRepository } from '../../feed/repositories/feed-item.repository';
import { mapFeedItemToDto } from '../../feed/mappers/map-feed-item-to-dto';
import { buildFeedCursor, parseFeedCursor } from '../../feed/utils/parse-feed-cursor';
import { ListTournamentFeedQueryDto } from '../dto/list-tournament-feed-query.dto';
import { TournamentRepository } from '../repositories/tournament.repository';

const DEFAULT_TOURNAMENT_FEED_LIMIT = 20;

@Injectable()
export class ListTournamentFeedItemsUseCase {
  constructor(
    private readonly tournamentRepository: TournamentRepository,
    private readonly feedItemRepository: FeedItemRepository,
  ) {}

  async execute(
    tournamentId: string,
    query: ListTournamentFeedQueryDto,
  ): Promise<ListFeedResponseDto> {
    const tournament = await this.tournamentRepository.findById(tournamentId);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }
    const limit = query.limit ?? DEFAULT_TOURNAMENT_FEED_LIMIT;
    const parsedCursor = parseFeedCursor(query.cursor);
    if (query.cursor && !parsedCursor) {
      throw new BadRequestException('Invalid feed cursor');
    }
    const rows = await this.feedItemRepository.listPageByTournament({
      tournamentId,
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
