import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CompetitionOrganizerModule } from '../competition-organizer/competition-organizer.module';
import { MatchModule } from '../match/match.module';
import { TeamRegistrationModule } from '../team-registration/team-registration.module';
import { TournamentController } from './tournament.controller';
import { TournamentService } from './tournament.service';
import { TournamentRepository } from './repositories/tournament.repository';
import { TypeOrmTournamentRepository } from './repositories/typeorm-tournament.repository';
import { CreateTournamentUseCase } from './use-cases/create-tournament.usecase';
import { FindTournamentByIdUseCase } from './use-cases/find-tournament-by-id.usecase';
import { SearchUpcomingTournamentsUseCase } from './use-cases/search-upcoming-tournaments.usecase';

@Module({
  imports: [
    AuthModule,
    forwardRef(() => CompetitionOrganizerModule),
    forwardRef(() => TeamRegistrationModule),
    forwardRef(() => MatchModule),
  ],
  controllers: [TournamentController],
  providers: [
    TournamentService,
    CreateTournamentUseCase,
    FindTournamentByIdUseCase,
    SearchUpcomingTournamentsUseCase,
    {
      provide: TournamentRepository,
      useClass: TypeOrmTournamentRepository,
    },
  ],
  exports: [TournamentService, TournamentRepository],
})
export class TournamentModule {}
