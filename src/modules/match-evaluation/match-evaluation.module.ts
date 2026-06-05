import { forwardRef, Module } from '@nestjs/common';
import { MatchModule } from '../match/match.module';
import { MatchEvaluationService } from './match-evaluation.service';
import { MatchEvaluationRepository } from './repositories/match-evaluation.repository';
import { TypeOrmMatchEvaluationRepository } from './repositories/typeorm-match-evaluation.repository';
import { CreateMatchEvaluationsForFinishedMatchUseCase } from './use-cases/create-match-evaluations-for-finished-match.usecase';

@Module({
  imports: [forwardRef(() => MatchModule)],
  providers: [
    MatchEvaluationService,
    CreateMatchEvaluationsForFinishedMatchUseCase,
    {
      provide: MatchEvaluationRepository,
      useClass: TypeOrmMatchEvaluationRepository,
    },
  ],
  exports: [
    MatchEvaluationRepository,
    CreateMatchEvaluationsForFinishedMatchUseCase,
  ],
})
export class MatchEvaluationModule {}
