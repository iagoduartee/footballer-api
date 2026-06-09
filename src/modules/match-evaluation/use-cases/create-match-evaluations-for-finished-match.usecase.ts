import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchRepository } from '../../match/repositories/match.repository';
import { FinalizeMatchPersistenceOptions } from '../../match/types/finalize-match-persistence-options';
import { MatchEvaluation } from '../entities/match-evaluation.entity';
import { MatchEvaluationRepository } from '../repositories/match-evaluation.repository';

@Injectable()
export class CreateMatchEvaluationsForFinishedMatchUseCase {
  constructor(
    private readonly matchEvaluationRepository: MatchEvaluationRepository,
    private readonly matchRepository: MatchRepository,
  ) {}

  async execute(
    matchId: string,
    options?: FinalizeMatchPersistenceOptions,
  ): Promise<MatchEvaluation[]> {
    const match = await this.matchRepository.findById(matchId, options);
    if (!match) {
      throw new NotFoundException('Match not found');
    }
    if (match.status !== MatchStatus.FINISHED) {
      throw new BadRequestException(
        'Match evaluations can only be created for finished matches',
      );
    }

    const existing = await this.matchEvaluationRepository.findByMatchId(
      matchId,
      options,
    );
    if (existing.length === 2) {
      return existing;
    }

    const coachAId = match.teamA.coach.id;
    const coachBId = match.teamB.coach.id;
    const existingCoachIds = new Set(existing.map((e) => e.coach.id));
    const toCreate: MatchEvaluation[] = [];

    if (!existingCoachIds.has(coachAId)) {
      const evaluationA = new MatchEvaluation();
      evaluationA.match = match;
      evaluationA.coach = match.teamA.coach;
      evaluationA.isSubmitted = false;
      evaluationA.submittedAt = null;
      toCreate.push(evaluationA);
    }

    if (!existingCoachIds.has(coachBId)) {
      const evaluationB = new MatchEvaluation();
      evaluationB.match = match;
      evaluationB.coach = match.teamB.coach;
      evaluationB.isSubmitted = false;
      evaluationB.submittedAt = null;
      toCreate.push(evaluationB);
    }

    if (toCreate.length === 0) {
      return existing;
    }

    const created = await this.matchEvaluationRepository.createMany(
      toCreate,
      options,
    );
    return [...existing, ...created];
  }
}
