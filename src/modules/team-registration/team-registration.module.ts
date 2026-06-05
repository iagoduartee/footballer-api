import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CoachModule } from '../coach/coach.module';
import { CompetitionOrganizerModule } from '../competition-organizer/competition-organizer.module';
import { TeamModule } from '../team/team.module';
import { TournamentModule } from '../tournament/tournament.module';
import { TeamRegistrationController } from './team-registration.controller';
import { TeamRegistrationRepository } from './repositories/team-registration.repository';
import { TypeOrmTeamRegistrationRepository } from './repositories/typeorm-team-registration.repository';
import { TeamRegistrationService } from './team-registration.service';
import { ApproveTeamRegistrationUseCase } from './use-cases/approve-team-registration.usecase';
import { CreateTeamRegistrationAsCoachUseCase } from './use-cases/create-team-registration-as-coach.usecase';
import { CreateTeamRegistrationUseCase } from './use-cases/create-team-registration.usecase';
import { GetMyTeamRegistrationsAsCoachUseCase } from './use-cases/get-my-team-registrations-as-coach.usecase';
import { GetTournamentTeamRegistrationsAsOrganizerUseCase } from './use-cases/get-tournament-team-registrations-as-organizer.usecase';
import { RejectTeamRegistrationUseCase } from './use-cases/reject-team-registration.usecase';

@Module({
  imports: [
    AuthModule,
    forwardRef(() => CoachModule),
    forwardRef(() => TeamModule),
    forwardRef(() => TournamentModule),
    forwardRef(() => CompetitionOrganizerModule),
  ],
  providers: [
    TeamRegistrationService,
    CreateTeamRegistrationUseCase,
    CreateTeamRegistrationAsCoachUseCase,
    GetMyTeamRegistrationsAsCoachUseCase,
    GetTournamentTeamRegistrationsAsOrganizerUseCase,
    ApproveTeamRegistrationUseCase,
    RejectTeamRegistrationUseCase,
    {
      provide: TeamRegistrationRepository,
      useClass: TypeOrmTeamRegistrationRepository,
    },
  ],
  controllers: [TeamRegistrationController],
  exports: [TeamRegistrationRepository, CreateTeamRegistrationUseCase],
})
export class TeamRegistrationModule {}
