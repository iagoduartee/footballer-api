import { PlayerEvaluation } from '../../player-evaluation/entities/player-evaluation.entity';
import { CoachMatchEvaluationPlayerEvaluationDto } from '../dto/coach-match-evaluation-player-evaluation.dto';

function toNumber(value: number | string | null): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  return typeof value === 'number' ? value : Number(value);
}

export function mapPlayerEvaluationToCoachEvaluationPlayerEvaluationDto(
  evaluation: PlayerEvaluation,
): CoachMatchEvaluationPlayerEvaluationDto {
  const dto = new CoachMatchEvaluationPlayerEvaluationDto();
  dto.id = evaluation.id;
  dto.tacticalScore = toNumber(evaluation.tacticalScore);
  dto.technicalScore = toNumber(evaluation.technicalScore);
  dto.physicalScore = toNumber(evaluation.physicalScore);
  dto.teamplayScore = toNumber(evaluation.teamplayScore);
  dto.overallScore = toNumber(evaluation.overallScore);
  return dto;
}
