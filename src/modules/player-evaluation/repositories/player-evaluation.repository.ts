import { PlayerEvaluation } from '../entities/player-evaluation.entity';

export abstract class PlayerEvaluationRepository {
  abstract findById(id: string): Promise<PlayerEvaluation | null>;
  abstract create(evaluation: PlayerEvaluation): Promise<PlayerEvaluation>;
  abstract save(evaluation: PlayerEvaluation): Promise<PlayerEvaluation>;
  abstract saveMany(evaluations: PlayerEvaluation[]): Promise<PlayerEvaluation[]>;
  abstract findByMatchIdAndCoachId(
    matchId: string,
    coachId: string,
  ): Promise<PlayerEvaluation[]>;
  abstract findByMatchIdCoachIdAndPlayerId(
    matchId: string,
    coachId: string,
    playerId: string,
  ): Promise<PlayerEvaluation | null>;
  abstract findByCoachIdAndPlayerIdAndTeamId(
    coachId: string,
    playerId: string,
    teamId: string,
  ): Promise<PlayerEvaluation[]>;
  abstract findByCoachIdAndTeamId(
    coachId: string,
    teamId: string,
  ): Promise<PlayerEvaluation[]>;
}
