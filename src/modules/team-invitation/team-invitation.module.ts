import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PlayerModule } from '../player/player.module';
import { TeamMembershipModule } from '../team-membership/team-membership.module';
import { TeamModule } from '../team/team.module';
import { TeamInvitationService } from './team-invitation.service';
import { TeamInvitationController } from './team-invitation.controller';
import { TeamInvitationRepository } from './repositories/team-invitation.repository';
import { TypeOrmTeamInvitationRepository } from './repositories/typeorm-team-invitation.repository';
import { AcceptTeamInvitationUseCase } from './use-cases/accept-team-invitation.usecase';
import { DeclineTeamInvitationUseCase } from './use-cases/decline-team-invitation.usecase';
import { CreateTeamInvitationUseCase } from './use-cases/create-team-invitation.usecase';
import { GetMyTeamInvitationsUseCase } from './use-cases/get-my-team-invitations.usecase';
import { FindTeamInvitationsByPlayerAndStatusUseCase } from './use-cases/find-team-invitations-by-player-and-status.usecase';

@Module({
  imports: [
    AuthModule,
    forwardRef(() => TeamModule),
    PlayerModule,
    TeamMembershipModule,
  ],
  providers: [
    TeamInvitationService,
    AcceptTeamInvitationUseCase,
    DeclineTeamInvitationUseCase,
    CreateTeamInvitationUseCase,
    GetMyTeamInvitationsUseCase,
    FindTeamInvitationsByPlayerAndStatusUseCase,
    {
      provide: TeamInvitationRepository,
      useClass: TypeOrmTeamInvitationRepository,
    },
  ],
  controllers: [TeamInvitationController],
  exports: [TeamInvitationRepository, CreateTeamInvitationUseCase],
})
export class TeamInvitationModule {}
