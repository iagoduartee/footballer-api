import { Injectable } from '@nestjs/common';
import { GeneratedTournamentAward } from '../../tournament/use-cases/generate-tournament-awards.usecase';
import { TournamentAwardType } from '../../tournament/enums/tournament-award-type.enum';
import { FeedItem } from '../entities/feed-item.entity';
import { FeedEventPriority } from '../enums/feed-event-priority.enum';
import { FeedEventType } from '../enums/feed-event-type.enum';
import { FeedItemRepository } from '../repositories/feed-item.repository';
import { buildFeedSourceKey } from '../utils/build-feed-source-key';

type GenerateFeedEventsForTournamentAwardsInput = {
  tournamentId: string;
  tournamentName: string;
  finishedAt: Date;
  awards: GeneratedTournamentAward[];
};

@Injectable()
export class GenerateFeedEventsForTournamentAwardsUseCase {
  constructor(private readonly feedItemRepository: FeedItemRepository) {}

  async execute(input: GenerateFeedEventsForTournamentAwardsInput): Promise<FeedItem[]> {
    const sourceKeys = input.awards.map((entry) =>
      buildFeedSourceKey({
        eventType: this.resolveFeedEventType(entry.award.type),
        tournamentId: input.tournamentId,
      }),
    );
    const existing = await this.feedItemRepository.findBySourceKeys(sourceKeys);
    const existingKeys = new Set(existing.map((item) => item.sourceKey));
    const items = input.awards
      .filter(
        (entry) =>
          !existingKeys.has(
            buildFeedSourceKey({
              eventType: this.resolveFeedEventType(entry.award.type),
              tournamentId: input.tournamentId,
            }),
          ),
      )
      .map((entry) => this.buildFeedItem(input, entry));
    if (items.length === 0) {
      return existing;
    }
    const created = await this.feedItemRepository.createMany(items);
    return [...existing, ...created];
  }

  private buildFeedItem(
    input: GenerateFeedEventsForTournamentAwardsInput,
    entry: GeneratedTournamentAward,
  ): FeedItem {
    const item = new FeedItem();
    item.eventType = this.resolveFeedEventType(entry.award.type);
    item.priority = FeedEventPriority.HIGH;
    item.sourceKey = buildFeedSourceKey({
      eventType: item.eventType,
      tournamentId: input.tournamentId,
    });
    item.occurredAt = input.finishedAt;
    item.player = entry.award.player;
    item.team = null;
    item.match = null;
    item.payload = {
      tournamentId: input.tournamentId,
      tournamentName: input.tournamentName,
      playerId: entry.award.player.id,
      playerName: entry.award.player.user.name,
      teamId: entry.teamId,
      teamName: entry.teamName,
      awardType: entry.award.type,
      ...(entry.statValue != null ? { statValue: entry.statValue } : {}),
    };
    return item;
  }

  private resolveFeedEventType(type: TournamentAwardType): FeedEventType {
    if (type === TournamentAwardType.BEST_PLAYER) {
      return FeedEventType.TOURNAMENT_BEST_PLAYER;
    }
    if (type === TournamentAwardType.TOP_SCORER) {
      return FeedEventType.TOURNAMENT_TOP_SCORER;
    }
    return FeedEventType.TOURNAMENT_TOP_ASSIST;
  }
}
