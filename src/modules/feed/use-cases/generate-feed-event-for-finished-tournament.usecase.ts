import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Team } from '../../team/entities/team.entity';
import { FeedItem } from '../entities/feed-item.entity';
import { FeedEventPriority } from '../enums/feed-event-priority.enum';
import { FeedEventType } from '../enums/feed-event-type.enum';
import { FeedItemRepository } from '../repositories/feed-item.repository';
import { buildFeedSourceKey } from '../utils/build-feed-source-key';

type GenerateFeedEventForFinishedTournamentInput = {
  tournamentId: string;
  tournamentName: string;
  championTeam: Team;
  finishedAt: Date;
};

@Injectable()
export class GenerateFeedEventForFinishedTournamentUseCase {
  constructor(private readonly feedItemRepository: FeedItemRepository) {}

  async execute(
    input: GenerateFeedEventForFinishedTournamentInput,
  ): Promise<FeedItem> {
    const sourceKey = buildFeedSourceKey({
      eventType: FeedEventType.TOURNAMENT_CHAMPION,
      tournamentId: input.tournamentId,
    });
    const existing = await this.feedItemRepository.findBySourceKeys([sourceKey]);
    if (existing.length > 0) {
      return existing[0];
    }
    const item = new FeedItem();
    item.eventType = FeedEventType.TOURNAMENT_CHAMPION;
    item.priority = FeedEventPriority.HIGH;
    item.sourceKey = sourceKey;
    item.occurredAt = input.finishedAt;
    item.player = null;
    item.team = input.championTeam;
    item.match = null;
    item.payload = {
      tournamentId: input.tournamentId,
      tournamentName: input.tournamentName,
      teamId: input.championTeam.id,
      teamName: input.championTeam.name,
    };
    const created = await this.feedItemRepository.createMany([item]);
    if (created.length === 0) {
      throw new BadRequestException('Failed to create tournament champion feed event');
    }
    return created[0];
  }
}
