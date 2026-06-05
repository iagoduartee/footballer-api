import { MatchEvaluation } from '../entities/match-evaluation.entity';

export abstract class MatchEvaluationRepository {
  abstract findById(id: string): Promise<MatchEvaluation | null>;
  abstract create(evaluation: MatchEvaluation): Promise<MatchEvaluation>;
  abstract createMany(
    evaluations: MatchEvaluation[],
  ): Promise<MatchEvaluation[]>;
  abstract findByMatchId(matchId: string): Promise<MatchEvaluation[]>;
  abstract findByMatchIdAndCoachProfileId(
    matchId: string,
    coachProfileId: string,
  ): Promise<MatchEvaluation | null>;
  abstract findAllByCoachProfileId(
    coachProfileId: string,
  ): Promise<MatchEvaluation[]>;
  abstract save(evaluation: MatchEvaluation): Promise<MatchEvaluation>;
}
