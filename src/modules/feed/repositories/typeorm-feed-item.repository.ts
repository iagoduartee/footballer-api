import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { RepositoryOptions } from '../../../common/database/repository-options';
import { getTypeOrmRepository } from '../../../common/database/typeorm-repository.util';
import { GLOBAL_FEED_ACHIEVEMENT_TYPE_VALUES } from '../../player-achievement/config/player-achievement-feed-config';
import { FeedItem } from '../entities/feed-item.entity';
import { FeedEventPriority } from '../enums/feed-event-priority.enum';
import { FeedEventType } from '../enums/feed-event-type.enum';
import { FeedItemRepository } from './feed-item.repository';

@Injectable()
export class TypeOrmFeedItemRepository implements FeedItemRepository {
  private readonly repository: Repository<FeedItem>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = this.dataSource.getRepository(FeedItem);
  }

  async createMany(
    items: FeedItem[],
    options?: RepositoryOptions,
  ): Promise<FeedItem[]> {
    if (items.length === 0) {
      return [];
    }
    return getTypeOrmRepository(this.dataSource, FeedItem, options).save(items);
  }

  async findBySourceKeys(
    sourceKeys: string[],
    options?: RepositoryOptions,
  ): Promise<FeedItem[]> {
    if (sourceKeys.length === 0) {
      return [];
    }
    return getTypeOrmRepository(this.dataSource, FeedItem, options)
      .createQueryBuilder('item')
      .where('item.source_key IN (:...sourceKeys)', { sourceKeys })
      .getMany();
  }

  async listPage(input: {
    limit: number;
    cursorOccurredAt: Date | null;
    cursorId: string | null;
    eventTypes: FeedEventType[] | null;
    excludeLowPriority: boolean;
  }): Promise<FeedItem[]> {
    const query = this.repository
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.player', 'player')
      .leftJoinAndSelect('player.user', 'playerUser')
      .leftJoinAndSelect('item.team', 'team')
      .leftJoinAndSelect('item.match', 'match')
      .orderBy('item.occurredAt', 'DESC')
      .addOrderBy('item.id', 'DESC')
      .take(input.limit);
    if (input.excludeLowPriority) {
      query.andWhere('item.priority != :lowPriority', {
        lowPriority: FeedEventPriority.LOW,
      });
      query.andWhere('item.event_type != :deprecatedHighPerformance', {
        deprecatedHighPerformance: FeedEventType.HIGH_PERFORMANCE_MATCH,
      });
      query.andWhere(
        `(item.event_type != :achievementUnlocked OR item.payload->>'achievementType' IN (:...globalAchievementTypes))`,
        {
          achievementUnlocked: FeedEventType.ACHIEVEMENT_UNLOCKED,
          globalAchievementTypes: [...GLOBAL_FEED_ACHIEVEMENT_TYPE_VALUES],
        },
      );
    }
    if (input.eventTypes && input.eventTypes.length > 0) {
      query.andWhere('item.event_type IN (:...eventTypes)', {
        eventTypes: input.eventTypes,
      });
    }
    if (input.cursorOccurredAt && input.cursorId) {
      query.andWhere(
        '(item.occurred_at < :cursorOccurredAt OR (item.occurred_at = :cursorOccurredAt AND item.id < :cursorId))',
        {
          cursorOccurredAt: input.cursorOccurredAt,
          cursorId: input.cursorId,
        },
      );
    }
    return query.getMany();
  }

  async listPageByTournament(input: {
    tournamentId: string;
    limit: number;
    cursorOccurredAt: Date | null;
    cursorId: string | null;
    excludeLowPriority: boolean;
  }): Promise<FeedItem[]> {
    const query = this.repository
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.player', 'player')
      .leftJoinAndSelect('player.user', 'playerUser')
      .leftJoinAndSelect('item.team', 'team')
      .leftJoinAndSelect('item.match', 'match')
      .leftJoin('match.tournament', 'matchTournament')
      .where(
        `(matchTournament.id = :tournamentId OR (item.event_type = :championEvent AND item.payload->>'tournamentId' = CAST(:tournamentId AS text)))`,
        {
          tournamentId: input.tournamentId,
          championEvent: FeedEventType.TOURNAMENT_CHAMPION,
        },
      )
      .orderBy('item.occurredAt', 'DESC')
      .addOrderBy('item.id', 'DESC')
      .take(input.limit);
    if (input.excludeLowPriority) {
      query.andWhere('item.priority != :lowPriority', {
        lowPriority: FeedEventPriority.LOW,
      });
      query.andWhere('item.event_type != :deprecatedHighPerformance', {
        deprecatedHighPerformance: FeedEventType.HIGH_PERFORMANCE_MATCH,
      });
      query.andWhere(
        `(item.event_type != :achievementUnlocked OR item.payload->>'achievementType' IN (:...globalAchievementTypes))`,
        {
          achievementUnlocked: FeedEventType.ACHIEVEMENT_UNLOCKED,
          globalAchievementTypes: [...GLOBAL_FEED_ACHIEVEMENT_TYPE_VALUES],
        },
      );
    }
    if (input.cursorOccurredAt && input.cursorId) {
      query.andWhere(
        '(item.occurred_at < :cursorOccurredAt OR (item.occurred_at = :cursorOccurredAt AND item.id < :cursorId))',
        {
          cursorOccurredAt: input.cursorOccurredAt,
          cursorId: input.cursorId,
        },
      );
    }
    return query.getMany();
  }

  async listPageByPlayer(input: {
    playerId: string;
    limit: number;
    cursorOccurredAt: Date | null;
    cursorId: string | null;
    excludeLowPriority: boolean;
  }): Promise<FeedItem[]> {
    const query = this.repository
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.player', 'player')
      .leftJoinAndSelect('player.user', 'playerUser')
      .leftJoinAndSelect('item.team', 'team')
      .leftJoinAndSelect('item.match', 'match')
      .where('item.player_id = :playerId', { playerId: input.playerId })
      .orderBy('item.occurredAt', 'DESC')
      .addOrderBy('item.id', 'DESC')
      .take(input.limit);
    if (input.excludeLowPriority) {
      query.andWhere('item.priority != :lowPriority', {
        lowPriority: FeedEventPriority.LOW,
      });
      query.andWhere('item.event_type != :deprecatedHighPerformance', {
        deprecatedHighPerformance: FeedEventType.HIGH_PERFORMANCE_MATCH,
      });
      query.andWhere(
        `(item.event_type != :achievementUnlocked OR item.payload->>'achievementType' IN (:...globalAchievementTypes))`,
        {
          achievementUnlocked: FeedEventType.ACHIEVEMENT_UNLOCKED,
          globalAchievementTypes: [...GLOBAL_FEED_ACHIEVEMENT_TYPE_VALUES],
        },
      );
    }
    if (input.cursorOccurredAt && input.cursorId) {
      query.andWhere(
        '(item.occurred_at < :cursorOccurredAt OR (item.occurred_at = :cursorOccurredAt AND item.id < :cursorId))',
        {
          cursorOccurredAt: input.cursorOccurredAt,
          cursorId: input.cursorId,
        },
      );
    }
    return query.getMany();
  }
}
