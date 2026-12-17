import { CoachMatchEvaluationListMatchDto } from './coach-match-evaluation-list-match.dto';

export class CoachMatchEvaluationListItemDto {
  id: string;
  isSubmitted: boolean;
  /** ISO 8601 when set. */
  submittedAt: string | null;
  /** ISO 8601. Used to order rows that share a match date. */
  createdAt: string;
  match: CoachMatchEvaluationListMatchDto;
}
