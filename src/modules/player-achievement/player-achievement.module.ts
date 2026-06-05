import { forwardRef, Module } from '@nestjs/common';
import { MatchModule } from '../match/match.module';
import { MatchPlayerStatsModule } from '../match-player-stats/match-player-stats.module';
import { PlayerStatsModule } from '../player-stats/player-stats.module';
import { PlayerAchievementService } from './player-achievement.service';
import { PlayerAchievementRepository } from './repositories/player-achievement.repository';
import { TypeOrmPlayerAchievementRepository } from './repositories/typeorm-player-achievement.repository';
import { CreatePlayerAchievementsForFinishedMatchUseCase } from './use-cases/create-player-achievements-for-finished-match.usecase';
import { GetPlayerAchievementsByMatchIdUseCase } from './use-cases/get-player-achievements-by-match-id.usecase';

@Module({
  imports: [
    forwardRef(() => MatchModule),
    forwardRef(() => MatchPlayerStatsModule),
    PlayerStatsModule,
  ],
  providers: [
    PlayerAchievementService,
    CreatePlayerAchievementsForFinishedMatchUseCase,
    GetPlayerAchievementsByMatchIdUseCase,
    {
      provide: PlayerAchievementRepository,
      useClass: TypeOrmPlayerAchievementRepository,
    },
  ],
  exports: [
    PlayerAchievementRepository,
    PlayerAchievementService,
    CreatePlayerAchievementsForFinishedMatchUseCase,
    GetPlayerAchievementsByMatchIdUseCase,
  ],
})
export class PlayerAchievementModule {}
