import { CoachHomeMatchDto } from './coach-home-match.dto';
import { CoachMatchEvaluationPlayerDto } from './coach-match-evaluation-player.dto';

export class CoachMatchEvaluationDetailDto {
  id: string;
  isSubmitted: boolean;
  /** ISO 8601 when set. */
  submittedAt: string | null;
  match: CoachHomeMatchDto;
  players: CoachMatchEvaluationPlayerDto[];
}
