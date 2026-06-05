import { MatchEvaluation } from '../../match-evaluation/entities/match-evaluation.entity';
import { mapTeamToSummaryDto } from '../../team/mappers/map-team-to-summary.mapper';
import { CoachHomeMatchDto } from '../dto/coach-home-match.dto';
import { CoachHomeMatchEvaluationDto } from '../dto/coach-home-match-evaluation.dto';

export function mapMatchEvaluationToCoachHomeDto(
  evaluation: MatchEvaluation,
): CoachHomeMatchEvaluationDto {
  const dto = new CoachHomeMatchEvaluationDto();
  dto.id = evaluation.id;
  dto.isSubmitted = evaluation.isSubmitted;
  dto.submittedAt = evaluation.submittedAt
    ? evaluation.submittedAt.toISOString()
    : null;
  dto.match = mapMatchToCoachHomeDto(evaluation.match);
  return dto;
}

export function mapMatchToCoachHomeDto(
  match: MatchEvaluation['match'],
): CoachHomeMatchDto {
  const dto = new CoachHomeMatchDto();
  dto.id = match.id;
  dto.teamA = mapTeamToSummaryDto(match.teamA);
  dto.teamB = mapTeamToSummaryDto(match.teamB);
  dto.matchDate = match.matchDate ? match.matchDate.toISOString() : null;
  dto.teamAScore = match.teamAScore;
  dto.teamBScore = match.teamBScore;
  dto.status = match.status;
  return dto;
}
