import { Module } from '@nestjs/common';
import { PlayerStatsService } from './player-stats.service';
import { PlayerStatsRepository } from './repositories/player-stats.repository';
import { TypeOrmPlayerStatsRepository } from './repositories/typeorm-player-stats.repository';
import { UpdatePlayerStatsFromFinishedMatchUseCase } from './use-cases/update-player-stats-from-finished-match.usecase';

@Module({
  providers: [
    PlayerStatsService,
    UpdatePlayerStatsFromFinishedMatchUseCase,
    {
      provide: PlayerStatsRepository,
      useClass: TypeOrmPlayerStatsRepository,
    },
  ],
  exports: [
    PlayerStatsRepository,
    PlayerStatsService,
    UpdatePlayerStatsFromFinishedMatchUseCase,
  ],
})
export class PlayerStatsModule {}
