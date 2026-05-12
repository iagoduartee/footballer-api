import { forwardRef, Module } from '@nestjs/common';
import { CoachModule } from '../coach/coach.module';
import { PlayerModule } from '../player/player.module';
import { TeamMembershipModule } from '../team-membership/team-membership.module';
import { UserModule } from '../user/user.module';
import { TeamController } from './team.controller';
import { TeamRepository } from './repositories/team.repository';
import { TeamService } from './team.service';
import { TypeOrmTeamRepository } from './repositories/typeorm-team.repository';
import { CreateTeamUseCase } from './use-cases/create-team.usecase';
import { FindAllTeamsUseCase } from './use-cases/find-all-teams.usecase';
import { GetMyTeamByCoachProfileIdUseCase } from './use-cases/get-my-team-by-coach-profile-id.usecase';
import { GetMyTeamUseCase } from './use-cases/get-my-team.usecase';
import { GetTeamMembersUseCase } from './use-cases/get-team-members.usecase';
import { GetTeamWithRosterUseCase } from './use-cases/get-team-with-roster.usecase';

@Module({
  imports: [
    forwardRef(() => CoachModule),
    UserModule,
    TeamMembershipModule,
    PlayerModule,
  ],
  controllers: [TeamController],
  providers: [
    TeamService,
    CreateTeamUseCase,
    FindAllTeamsUseCase,
    GetMyTeamUseCase,
    GetMyTeamByCoachProfileIdUseCase,
    GetTeamMembersUseCase,
    GetTeamWithRosterUseCase,
    {
      provide: TeamRepository,
      useClass: TypeOrmTeamRepository,
    },
  ],
  exports: [TeamRepository, TeamService],
})
export class TeamModule {}
