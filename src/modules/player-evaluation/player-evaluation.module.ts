import { Module } from '@nestjs/common';
import { PlayerEvaluationService } from './player-evaluation.service';
import { PlayerEvaluationRepository } from './repositories/player-evaluation.repository';
import { TypeOrmPlayerEvaluationRepository } from './repositories/typeorm-player-evaluation.repository';

@Module({
  providers: [
    PlayerEvaluationService,
    {
      provide: PlayerEvaluationRepository,
      useClass: TypeOrmPlayerEvaluationRepository,
    },
  ],
  exports: [PlayerEvaluationRepository, PlayerEvaluationService],
})
export class PlayerEvaluationModule {}
