import { MatchStatus } from '../../match/enums/match-status.enum';
import { TeamSummaryDto } from '../../team/dto/team-summary.dto';

export class CoachMatchEvaluationListMatchDto {
  id: string;
  teamA: TeamSummaryDto;
  teamB: TeamSummaryDto;
  /** ISO 8601 when set. */
  matchDate: string | null;
  teamAScore: number | null;
  teamBScore: number | null;
  status: MatchStatus | null;
  tournamentName: string;
}
