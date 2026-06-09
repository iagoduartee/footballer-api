import { Module } from '@nestjs/common';
import { CoachProfileRepository } from '../coach/repositories/coach-profile.repository';
import { TypeOrmCoachProfileRepository } from '../coach/repositories/typeorm-coach-profile.repository';
import { PlayerProfileRepository } from '../player/repositories/player-profile.repository';
import { TypeOrmPlayerProfileRepository } from '../player/repositories/typeorm-player-profile.repository';
import { TeamRepository } from '../team/repositories/team.repository';
import { TypeOrmTeamRepository } from '../team/repositories/typeorm-team.repository';
import { TeamTitleRepository } from '../team/repositories/team-title.repository';
import { TypeOrmTeamTitleRepository } from '../team/repositories/typeorm-team-title.repository';

/** Shared profile/team repositories without feature-module imports (avoids circular deps). */
@Module({
  providers: [
    {
      provide: PlayerProfileRepository,
      useClass: TypeOrmPlayerProfileRepository,
    },
    {
      provide: CoachProfileRepository,
      useClass: TypeOrmCoachProfileRepository,
    },
    {
      provide: TeamRepository,
      useClass: TypeOrmTeamRepository,
    },
    {
      provide: TeamTitleRepository,
      useClass: TypeOrmTeamTitleRepository,
    },
  ],
  exports: [
    PlayerProfileRepository,
    CoachProfileRepository,
    TeamRepository,
    TeamTitleRepository,
  ],
})
export class ProfilesInfraModule {}
