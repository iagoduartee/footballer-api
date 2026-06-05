import { PlayerEvaluation } from '../../player-evaluation/entities/player-evaluation.entity';
import { PlayerPublicProfileCoachEvaluationAveragesDto } from '../dto/player-public-profile-coach-evaluation-averages.dto';

type ScoreField =
  | 'technicalScore'
  | 'tacticalScore'
  | 'physicalScore'
  | 'teamplayScore'
  | 'overallScore';

export function computeAveragePlayerEvaluationScores(
  evaluations: PlayerEvaluation[],
): PlayerPublicProfileCoachEvaluationAveragesDto {
  const dto = new PlayerPublicProfileCoachEvaluationAveragesDto();
  dto.evaluationCount = evaluations.length;
  if (evaluations.length === 0) {
    dto.technicalScore = null;
    dto.tacticalScore = null;
    dto.physicalScore = null;
    dto.teamplayScore = null;
    dto.overallScore = null;
    return dto;
  }
  dto.technicalScore = computeAverageForField(evaluations, 'technicalScore');
  dto.tacticalScore = computeAverageForField(evaluations, 'tacticalScore');
  dto.physicalScore = computeAverageForField(evaluations, 'physicalScore');
  dto.teamplayScore = computeAverageForField(evaluations, 'teamplayScore');
  dto.overallScore = computeAverageForField(evaluations, 'overallScore');
  return dto;
}

function computeAverageForField(
  evaluations: PlayerEvaluation[],
  field: ScoreField,
): number | null {
  const values = evaluations
    .map((evaluation) => resolveNumericScore(evaluation[field]))
    .filter((value): value is number => value !== null);
  if (values.length === 0) {
    return null;
  }
  const sum = values.reduce((total, value) => total + value, 0);
  const average = sum / values.length;
  return Math.round(average * 10) / 10;
}

function resolveNumericScore(value: number | string | null): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  const numericValue = typeof value === 'number' ? value : Number(value);
  if (Number.isNaN(numericValue)) {
    return null;
  }
  return numericValue;
}
