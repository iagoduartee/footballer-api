import { forwardRef, Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { MatchModule } from '../match/match.module';
import { MatchEvaluationModule } from '../match-evaluation/match-evaluation.module';
import { MatchPlayerStatsModule } from '../match-player-stats/match-player-stats.module';
import { PlayerEvaluationModule } from '../player-evaluation/player-evaluation.module';
import { ProfilesInfraModule } from '../profiles-infra/profiles-infra.module';
import { TeamInvitationModule } from '../team-invitation/team-invitation.module';
import { TeamMembershipModule } from '../team-membership/team-membership.module';
import { TeamModule } from '../team/team.module';
import { UserModule } from '../user/user.module';
import { CoachService } from './coach.service';
import { CoachController } from './coach.controller';
import { CreateCoachProfileUseCase } from './use-cases/create-coach-profile.usecase';
import { CreateTeamInvitationAsCoachUseCase } from './use-cases/create-team-invitation-as-coach.usecase';
import { FindCoachProfileByUserIdUseCase } from './use-cases/find-coach-profile-by-user-id.usecase';
import { GetCoachHomeUseCase } from './use-cases/get-coach-home.usecase';
import { GetMyCoachProfileUseCase } from './use-cases/get-my-coach-profile.usecase';
import { GetPublicCoachProfileUseCase } from './use-cases/get-public-coach-profile.usecase';
import { GetMatchEvaluationDetailAsCoachUseCase } from './use-cases/get-match-evaluation-detail-as-coach.usecase';
import { GetMatchEvaluationsAsCoachUseCase } from './use-cases/get-match-evaluations-as-coach.usecase';
import { GetTeamInvitationsAsCoachUseCase } from './use-cases/get-team-invitations-as-coach.usecase';
import { SubmitMatchEvaluationAsCoachUseCase } from './use-cases/submit-match-evaluation-as-coach.usecase';

@Module({
  imports: [
    AuthModule,
    UserModule,
    forwardRef(() => TeamModule),
    forwardRef(() => TeamInvitationModule),
    forwardRef(() => MatchEvaluationModule),
    forwardRef(() => MatchPlayerStatsModule),
    MatchModule,
    TeamMembershipModule,
    PlayerEvaluationModule,
    ProfilesInfraModule,
  ],
  providers: [
    CoachService,
    CreateCoachProfileUseCase,
    CreateTeamInvitationAsCoachUseCase,
    FindCoachProfileByUserIdUseCase,
    GetCoachHomeUseCase,
    GetMyCoachProfileUseCase,
    GetPublicCoachProfileUseCase,
    GetMatchEvaluationDetailAsCoachUseCase,
    GetMatchEvaluationsAsCoachUseCase,
    GetTeamInvitationsAsCoachUseCase,
    SubmitMatchEvaluationAsCoachUseCase,
  ],
  controllers: [CoachController],
  exports: [ProfilesInfraModule],
})
export class CoachModule {}
