import { Module } from '@nestjs/common';
import { MatchPlayerStatsModule } from '../match-player-stats/match-player-stats.module';
import { PlayerAchievementModule } from '../player-achievement/player-achievement.module';
import { PlayerEvaluationModule } from '../player-evaluation/player-evaluation.module';
import { PlayerStatsModule } from '../player-stats/player-stats.module';
import { ProfilesInfraModule } from '../profiles-infra/profiles-infra.module';
import { TeamInvitationRepository } from '../team-invitation/repositories/team-invitation.repository';
import { TypeOrmTeamInvitationRepository } from '../team-invitation/repositories/typeorm-team-invitation.repository';
import { TeamMembershipModule } from '../team-membership/team-membership.module';
import { FeedModule } from '../feed/feed.module';
import { TournamentModule } from '../tournament/tournament.module';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { PlayerService } from './player.service';
import { PlayerController } from './player.controller';
import { CreatePlayerProfileUseCase } from './use-cases/create-player-profile.usecase';
import { FindPlayerProfileByUserIdUseCase } from './use-cases/find-player-profile-by-user-id.usecase';
import { GetPlayerHomeUseCase } from './use-cases/get-player-home.usecase';
import { GetMyPlayerProfileUseCase } from './use-cases/get-my-player-profile.usecase';
import { GetCoachEvaluationAveragesForPlayerUseCase } from './use-cases/get-coach-evaluation-averages-for-player.usecase';
import { GetPlayerAchievementTotalsUseCase } from './use-cases/get-player-achievement-totals.usecase';
import { GetPublicPlayerProfileUseCase } from './use-cases/get-public-player-profile.usecase';
import { DiscoverPlayerProfilesUseCase } from './use-cases/discover-player-profiles.usecase';
import { ListPlayerMatchHistoryUseCase } from './use-cases/list-player-match-history.usecase';
import { ListPlayerFeedItemsUseCase } from './use-cases/list-player-feed-items.usecase';
import { SearchPlayerProfilesByNameUseCase } from './use-cases/search-player-profiles-by-name.usecase';

@Module({
  imports: [
    AuthModule,
    UserModule,
    TeamMembershipModule,
    MatchPlayerStatsModule,
    PlayerStatsModule,
    PlayerEvaluationModule,
    PlayerAchievementModule,
    ProfilesInfraModule,
    FeedModule,
    TournamentModule,
  ],
  providers: [
    PlayerService,
    CreatePlayerProfileUseCase,
    FindPlayerProfileByUserIdUseCase,
    GetPlayerHomeUseCase,
    GetMyPlayerProfileUseCase,
    GetCoachEvaluationAveragesForPlayerUseCase,
    GetPlayerAchievementTotalsUseCase,
    GetPublicPlayerProfileUseCase,
    SearchPlayerProfilesByNameUseCase,
    DiscoverPlayerProfilesUseCase,
    ListPlayerMatchHistoryUseCase,
    ListPlayerFeedItemsUseCase,
    {
      provide: TeamInvitationRepository,
      useClass: TypeOrmTeamInvitationRepository,
    },
  ],
  controllers: [PlayerController],
  exports: [ProfilesInfraModule, PlayerService],
})
export class PlayerModule {}
