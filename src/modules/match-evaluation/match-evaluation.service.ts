import { Injectable } from '@nestjs/common';
import { MatchEvaluation } from './entities/match-evaluation.entity';
import { CreateMatchEvaluationsForFinishedMatchUseCase } from './use-cases/create-match-evaluations-for-finished-match.usecase';

@Injectable()
export class MatchEvaluationService {
  constructor(
    private readonly createMatchEvaluationsForFinishedMatchUseCase: CreateMatchEvaluationsForFinishedMatchUseCase,
  ) {}

  async createForFinishedMatch(matchId: string): Promise<MatchEvaluation[]> {
    return this.createMatchEvaluationsForFinishedMatchUseCase.execute(matchId);
  }
}
