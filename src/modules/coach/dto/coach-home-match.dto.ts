import { TeamSummaryDto } from '../../team/dto/team-summary.dto';
import { MatchStatus } from '../../match/enums/match-status.enum';

export class CoachHomeMatchDto {
  id: string;
  teamA: TeamSummaryDto;
  teamB: TeamSummaryDto;
  /** ISO 8601 when set. */
  matchDate: string | null;
  teamAScore: number | null;
  teamBScore: number | null;
  status: MatchStatus | null;
}
