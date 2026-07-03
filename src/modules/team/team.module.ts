import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CoachModule } from '../coach/coach.module';
import { PlayerModule } from '../player/player.module';
import { ProfilesInfraModule } from '../profiles-infra/profiles-infra.module';
import { TeamMembershipModule } from '../team-membership/team-membership.module';
import { UserModule } from '../user/user.module';
import { TeamController } from './team.controller';
import { TeamService } from './team.service';
import { CreateTeamUseCase } from './use-cases/create-team.usecase';
import { FindAllTeamsUseCase } from './use-cases/find-all-teams.usecase';
import { GetMyTeamByCoachProfileIdUseCase } from './use-cases/get-my-team-by-coach-profile-id.usecase';
import { GetMyTeamUseCase } from './use-cases/get-my-team.usecase';
import { GetTeamMembersUseCase } from './use-cases/get-team-members.usecase';
import { GetTeamWithRosterUseCase } from './use-cases/get-team-with-roster.usecase';
import { UpdateTeamBrandingAsCoachUseCase } from './use-cases/update-team-branding-as-coach.usecase';

@Module({
  imports: [
    AuthModule,
    forwardRef(() => CoachModule),
    UserModule,
    TeamMembershipModule,
    PlayerModule,
    ProfilesInfraModule,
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
    UpdateTeamBrandingAsCoachUseCase,
  ],
  exports: [ProfilesInfraModule, TeamService],
})
export class TeamModule {}
