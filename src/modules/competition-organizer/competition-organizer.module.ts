import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { MatchModule } from '../match/match.module';
import { TeamRegistrationModule } from '../team-registration/team-registration.module';
import { TournamentModule } from '../tournament/tournament.module';
import { UserModule } from '../user/user.module';
import { CompetitionOrganizerController } from './competition-organizer.controller';
import { CompetitionOrganizerService } from './competition-organizer.service';
import { CompetitionOrganizerRepository } from './repositories/competition-organizer.repository';
import { TypeOrmCompetitionOrganizerRepository } from './repositories/typeorm-competition-organizer.repository';
import { CreateCompetitionOrganizerUseCase } from './use-cases/create-competition-organizer.usecase';
import { FindCompetitionOrganizerByIdUseCase } from './use-cases/find-competition-organizer-by-id.usecase';
import { GetCompetitionOrganizerDashboardUseCase } from './use-cases/get-competition-organizer-dashboard.usecase';
import { GetMyTournamentsUseCase } from './use-cases/get-my-tournaments.usecase';

@Module({
  imports: [
    AuthModule,
    UserModule,
    forwardRef(() => TournamentModule),
    forwardRef(() => MatchModule),
    forwardRef(() => TeamRegistrationModule),
  ],
  controllers: [CompetitionOrganizerController],
  providers: [
    CompetitionOrganizerService,
    CreateCompetitionOrganizerUseCase,
    FindCompetitionOrganizerByIdUseCase,
    GetCompetitionOrganizerDashboardUseCase,
    GetMyTournamentsUseCase,
    {
      provide: CompetitionOrganizerRepository,
      useClass: TypeOrmCompetitionOrganizerRepository,
    },
  ],
  exports: [CompetitionOrganizerService, CompetitionOrganizerRepository],
})
export class CompetitionOrganizerModule {}
