import { CoachHomeMatchDto } from './coach-home-match.dto';

export class CoachHomeMatchEvaluationDto {
  id: string;
  isSubmitted: boolean;
  /** ISO 8601 when set. */
  submittedAt: string | null;
  match: CoachHomeMatchDto;
}
