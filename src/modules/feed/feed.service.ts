import { Injectable } from '@nestjs/common';
import { ListFeedResponseDto } from './dto/feed-item.dto';
import { ListFeedQueryDto } from './dto/list-feed-query.dto';
import { GenerateFeedEventsForFinishedMatchUseCase } from './use-cases/generate-feed-events-for-finished-match.usecase';
import { ListFeedItemsUseCase } from './use-cases/list-feed-items.usecase';

@Injectable()
export class FeedService {
  constructor(
    private readonly listFeedItemsUseCase: ListFeedItemsUseCase,
    private readonly generateFeedEventsForFinishedMatchUseCase: GenerateFeedEventsForFinishedMatchUseCase,
  ) {}

  async listFeed(query: ListFeedQueryDto): Promise<ListFeedResponseDto> {
    return this.listFeedItemsUseCase.execute(query);
  }

  async generateFeedEventsForFinishedMatch(matchId: string) {
    return this.generateFeedEventsForFinishedMatchUseCase.execute(matchId);
  }
}
