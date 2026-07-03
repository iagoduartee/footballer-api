import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CompetitionOrganizerModule } from '../competition-organizer/competition-organizer.module';
import { FeedModule } from '../feed/feed.module';
import { MatchModule } from '../match/match.module';
import { MatchPlayerStatsModule } from '../match-player-stats/match-player-stats.module';
import { TeamRegistrationModule } from '../team-registration/team-registration.module';
import { ProfilesInfraModule } from '../profiles-infra/profiles-infra.module';
import { TournamentController } from './tournament.controller';
import { TournamentService } from './tournament.service';
import { TournamentRepository } from './repositories/tournament.repository';
import { TypeOrmTournamentRepository } from './repositories/typeorm-tournament.repository';
import { CreateTournamentUseCase } from './use-cases/create-tournament.usecase';
import { FindTournamentByIdUseCase } from './use-cases/find-tournament-by-id.usecase';
import { FinishTournamentAsOrganizerUseCase } from './use-cases/finish-tournament-as-organizer.usecase';
import { GenerateLeagueFixturesUseCase } from './use-cases/generate-league-fixtures.usecase';
import { GenerateTournamentAwardsUseCase } from './use-cases/generate-tournament-awards.usecase';
import { GetPlayerTournamentAwardsUseCase } from './use-cases/get-player-tournament-awards.usecase';
import { GetTournamentAwardsUseCase } from './use-cases/get-tournament-awards.usecase';
import { GetTournamentPlayerParticipantsUseCase } from './use-cases/get-tournament-player-participants.usecase';
import { GetTournamentStandingsUseCase } from './use-cases/get-tournament-standings.usecase';
import { TournamentAwardRepository } from './repositories/tournament-award.repository';
import { TypeOrmTournamentAwardRepository } from './repositories/typeorm-tournament-award.repository';
import { TournamentRoundRepository } from './repositories/tournament-round.repository';
import { TypeOrmTournamentRoundRepository } from './repositories/typeorm-tournament-round.repository';
import { CancelTournamentAsOrganizerUseCase } from './use-cases/cancel-tournament-as-organizer.usecase';
import { GetTournamentHighlightsUseCase } from './use-cases/get-tournament-highlights.usecase';
import { GetTournamentRankingsUseCase } from './use-cases/get-tournament-rankings.usecase';
import { ListTournamentFeedItemsUseCase } from './use-cases/list-tournament-feed-items.usecase';
import { SearchUpcomingTournamentsUseCase } from './use-cases/search-upcoming-tournaments.usecase';
import { StartTournamentAsOrganizerUseCase } from './use-cases/start-tournament-as-organizer.usecase';

@Module({
  imports: [
    AuthModule,
    ProfilesInfraModule,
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
    GetTournamentStandingsUseCase,
    GetTournamentHighlightsUseCase,
    ListTournamentFeedItemsUseCase,
    StartTournamentAsOrganizerUseCase,
    FinishTournamentAsOrganizerUseCase,
    CancelTournamentAsOrganizerUseCase,
    GenerateLeagueFixturesUseCase,
    GenerateTournamentAwardsUseCase,
    GetTournamentAwardsUseCase,
    GetTournamentPlayerParticipantsUseCase,
    GetPlayerTournamentAwardsUseCase,
    {
      provide: TournamentRepository,
      useClass: TypeOrmTournamentRepository,
    },
    {
      provide: TournamentAwardRepository,
      useClass: TypeOrmTournamentAwardRepository,
    },
    {
      provide: TournamentRoundRepository,
      useClass: TypeOrmTournamentRoundRepository,
    },
  ],
  exports: [
    TournamentService,
    TournamentRepository,
    TournamentAwardRepository,
    GetPlayerTournamentAwardsUseCase,
    GetTournamentStandingsUseCase,
  ],
})
export class TournamentModule {}
