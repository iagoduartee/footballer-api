import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { MatchPlayerStatsModule } from '../match-player-stats/match-player-stats.module';
import { PostMatchModule } from '../post-match/post-match.module';
import { ProfilesInfraModule } from '../profiles-infra/profiles-infra.module';
import { MediaCardsController } from './media-cards.controller';
import { MediaCardsService } from './media-cards.service';
import {
  GetLatestPostMatchMediaCardUseCase,
  GetPlayerTeamPerformanceMediaCardUseCase,
  ListPlayerMediaCardTeamsUseCase,
} from './use-cases/media-cards.usecases';

@Module({
  imports: [
    AuthModule,
    ProfilesInfraModule,
    MatchPlayerStatsModule,
    PostMatchModule,
  ],
  controllers: [MediaCardsController],
  providers: [
    MediaCardsService,
    GetLatestPostMatchMediaCardUseCase,
    ListPlayerMediaCardTeamsUseCase,
    GetPlayerTeamPerformanceMediaCardUseCase,
  ],
})
export class MediaCardsModule {}
