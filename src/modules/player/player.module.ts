import { Module } from '@nestjs/common';
import { TeamInvitationRepository } from '../team-invitation/repositories/team-invitation.repository';
import { TypeOrmTeamInvitationRepository } from '../team-invitation/repositories/typeorm-team-invitation.repository';
import { TeamMembershipModule } from '../team-membership/team-membership.module';
import { UserModule } from '../user/user.module';
import { PlayerService } from './player.service';
import { PlayerController } from './player.controller';
import { PlayerProfileRepository } from './repositories/player-profile.repository';
import { TypeOrmPlayerProfileRepository } from './repositories/typeorm-player-profile.repository';
import { CreatePlayerProfileUseCase } from './use-cases/create-player-profile.usecase';
import { FindPlayerProfileByUserIdUseCase } from './use-cases/find-player-profile-by-user-id.usecase';
import { GetPlayerHomeUseCase } from './use-cases/get-player-home.usecase';
import { GetMyPlayerProfileUseCase } from './use-cases/get-my-player-profile.usecase';
import { SearchPlayerProfilesByNameUseCase } from './use-cases/search-player-profiles-by-name.usecase';

@Module({
  imports: [UserModule, TeamMembershipModule],
  providers: [
    PlayerService,
    CreatePlayerProfileUseCase,
    FindPlayerProfileByUserIdUseCase,
    GetPlayerHomeUseCase,
    GetMyPlayerProfileUseCase,
    SearchPlayerProfilesByNameUseCase,
    {
      provide: PlayerProfileRepository,
      useClass: TypeOrmPlayerProfileRepository,
    },
    {
      provide: TeamInvitationRepository,
      useClass: TypeOrmTeamInvitationRepository,
    },
  ],
  controllers: [PlayerController],
  exports: [PlayerProfileRepository],
})
export class PlayerModule {}
