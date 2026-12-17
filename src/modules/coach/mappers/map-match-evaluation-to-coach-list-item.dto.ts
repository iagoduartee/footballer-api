import { MatchEvaluation } from '../../match-evaluation/entities/match-evaluation.entity';
import { CoachMatchEvaluationListItemDto } from '../dto/coach-match-evaluation-list-item.dto';
import { CoachMatchEvaluationListMatchDto } from '../dto/coach-match-evaluation-list-match.dto';
import { mapMatchToCoachHomeDto } from './map-match-evaluation-to-coach-home.dto';

export function mapMatchEvaluationToCoachListItemDto(
  evaluation: MatchEvaluation,
): CoachMatchEvaluationListItemDto {
  const homeMatch = mapMatchToCoachHomeDto(evaluation.match);
  const match = new CoachMatchEvaluationListMatchDto();
  match.id = homeMatch.id;
  match.teamA = homeMatch.teamA;
  match.teamB = homeMatch.teamB;
  match.matchDate = homeMatch.matchDate;
  match.teamAScore = homeMatch.teamAScore;
  match.teamBScore = homeMatch.teamBScore;
  match.status = homeMatch.status;
  match.tournamentName = evaluation.match.tournament.name;
  const dto = new CoachMatchEvaluationListItemDto();
  dto.id = evaluation.id;
  dto.isSubmitted = evaluation.isSubmitted;
  dto.submittedAt = evaluation.submittedAt
    ? evaluation.submittedAt.toISOString()
    : null;
  dto.createdAt = evaluation.createdAt.toISOString();
  dto.match = match;
  return dto;
}
