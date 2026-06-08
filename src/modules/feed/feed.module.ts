import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { MatchModule } from '../match/match.module';
import { MatchPlayerStatsModule } from '../match-player-stats/match-player-stats.module';
import { PlayerAchievementModule } from '../player-achievement/player-achievement.module';
import { PlayerStatsModule } from '../player-stats/player-stats.module';
import { FeedController } from './feed.controller';
import { FeedService } from './feed.service';
import { FeedItemRepository } from './repositories/feed-item.repository';
import { TypeOrmFeedItemRepository } from './repositories/typeorm-feed-item.repository';
import { GenerateFeedEventsForFinishedMatchUseCase } from './use-cases/generate-feed-events-for-finished-match.usecase';
import { ListFeedItemsUseCase } from './use-cases/list-feed-items.usecase';

@Module({
  imports: [
    AuthModule,
    forwardRef(() => MatchModule),
    forwardRef(() => MatchPlayerStatsModule),
    PlayerAchievementModule,
    PlayerStatsModule,
  ],
  providers: [
    FeedService,
    ListFeedItemsUseCase,
    GenerateFeedEventsForFinishedMatchUseCase,
    {
      provide: FeedItemRepository,
      useClass: TypeOrmFeedItemRepository,
    },
  ],
  controllers: [FeedController],
  exports: [
    FeedService,
    FeedItemRepository,
    GenerateFeedEventsForFinishedMatchUseCase,
  ],
})
export class FeedModule {}
