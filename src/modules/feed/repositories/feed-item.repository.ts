import { RepositoryOptions } from '../../../common/database/repository-options';
import { FeedItem } from '../entities/feed-item.entity';
import { FeedEventType } from '../enums/feed-event-type.enum';

export abstract class FeedItemRepository {
  abstract createMany(
    items: FeedItem[],
    options?: RepositoryOptions,
  ): Promise<FeedItem[]>;
  abstract findBySourceKeys(
    sourceKeys: string[],
    options?: RepositoryOptions,
  ): Promise<FeedItem[]>;
  abstract listPage(input: {
    limit: number;
    cursorOccurredAt: Date | null;
    cursorId: string | null;
    eventTypes: FeedEventType[] | null;
    excludeLowPriority: boolean;
  }): Promise<FeedItem[]>;
  abstract listPageByTournament(input: {
    tournamentId: string;
    limit: number;
    cursorOccurredAt: Date | null;
    cursorId: string | null;
    excludeLowPriority: boolean;
  }): Promise<FeedItem[]>;
  abstract listPageByPlayer(input: {
    playerId: string;
    limit: number;
    cursorOccurredAt: Date | null;
    cursorId: string | null;
    excludeLowPriority: boolean;
  }): Promise<FeedItem[]>;
}
