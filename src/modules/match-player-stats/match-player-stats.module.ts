import { forwardRef, Module } from '@nestjs/common';
import { FeedModule } from '../feed/feed.module';
import { PostMatchModule } from '../post-match/post-match.module';
import { MatchModule } from '../match/match.module';
import { PlayerAchievementModule } from '../player-achievement/player-achievement.module';
import { PlayerStatsModule } from '../player-stats/player-stats.module';
import { TeamMembershipModule } from '../team-membership/team-membership.module';
import { MatchPlayerStatsService } from './match-player-stats.service';
import { MatchPlayerStatRepository } from './repositories/match-player-stat.repository';
import { TypeOrmMatchPlayerStatRepository } from './repositories/typeorm-match-player-stat.repository';
import { CreateMatchPlayerStatsForFinishedMatchUseCase } from './use-cases/create-match-player-stats-for-finished-match.usecase';
import { GetMatchPlayerStatsByMatchIdUseCase } from './use-cases/get-match-player-stats-by-match-id.usecase';

@Module({
  imports: [
    forwardRef(() => MatchModule),
    forwardRef(() => PlayerAchievementModule),
    forwardRef(() => FeedModule),
    forwardRef(() => PostMatchModule),
    TeamMembershipModule,
    PlayerStatsModule,
  ],
  providers: [
    MatchPlayerStatsService,
    CreateMatchPlayerStatsForFinishedMatchUseCase,
    GetMatchPlayerStatsByMatchIdUseCase,
    {
      provide: MatchPlayerStatRepository,
      useClass: TypeOrmMatchPlayerStatRepository,
    },
  ],
  exports: [
    MatchPlayerStatRepository,
    CreateMatchPlayerStatsForFinishedMatchUseCase,
    GetMatchPlayerStatsByMatchIdUseCase,
  ],
})
export class MatchPlayerStatsModule {}
