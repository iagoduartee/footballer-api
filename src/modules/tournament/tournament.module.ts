import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CompetitionOrganizerModule } from '../competition-organizer/competition-organizer.module';
import { FeedModule } from '../feed/feed.module';
import { MatchModule } from '../match/match.module';
import { MatchPlayerStatsModule } from '../match-player-stats/match-player-stats.module';
import { TeamRegistrationModule } from '../team-registration/team-registration.module';
import { TournamentController } from './tournament.controller';
import { TournamentService } from './tournament.service';
import { TournamentRepository } from './repositories/tournament.repository';
import { TypeOrmTournamentRepository } from './repositories/typeorm-tournament.repository';
import { CreateTournamentUseCase } from './use-cases/create-tournament.usecase';
import { FindTournamentByIdUseCase } from './use-cases/find-tournament-by-id.usecase';
import { GetTournamentHighlightsUseCase } from './use-cases/get-tournament-highlights.usecase';
import { GetTournamentRankingsUseCase } from './use-cases/get-tournament-rankings.usecase';
import { ListTournamentFeedItemsUseCase } from './use-cases/list-tournament-feed-items.usecase';
import { SearchUpcomingTournamentsUseCase } from './use-cases/search-upcoming-tournaments.usecase';

@Module({
  imports: [
    AuthModule,
    forwardRef(() => CompetitionOrganizerModule),
    forwardRef(() => TeamRegistrationModule),
    forwardRef(() => MatchModule),
    forwardRef(() => MatchPlayerStatsModule),
    forwardRef(() => FeedModule),
  ],
  controllers: [TournamentController],
  providers: [
    TournamentService,
    CreateTournamentUseCase,
    FindTournamentByIdUseCase,
    SearchUpcomingTournamentsUseCase,
    GetTournamentRankingsUseCase,
    GetTournamentHighlightsUseCase,
    ListTournamentFeedItemsUseCase,
    {
      provide: TournamentRepository,
      useClass: TypeOrmTournamentRepository,
    },
  ],
  exports: [TournamentService, TournamentRepository],
})
export class TournamentModule {}
