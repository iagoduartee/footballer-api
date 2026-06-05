import { Module } from '@nestjs/common';
import { CoachProfileRepository } from '../coach/repositories/coach-profile.repository';
import { TypeOrmCoachProfileRepository } from '../coach/repositories/typeorm-coach-profile.repository';
import { PlayerProfileRepository } from '../player/repositories/player-profile.repository';
import { TypeOrmPlayerProfileRepository } from '../player/repositories/typeorm-player-profile.repository';
import { TeamRepository } from '../team/repositories/team.repository';
import { TypeOrmTeamRepository } from '../team/repositories/typeorm-team.repository';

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
  ],
  exports: [
    PlayerProfileRepository,
    CoachProfileRepository,
    TeamRepository,
  ],
})
export class ProfilesInfraModule {}
