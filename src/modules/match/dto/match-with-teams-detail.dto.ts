import { TeamSummaryDto } from '../../team/dto/team-summary.dto';
import { MatchStatus } from '../enums/match-status.enum';

export class MatchWithTeamsDetailDto {
  id: string;
  tournamentId: string;
  teamA: TeamSummaryDto;
  teamB: TeamSummaryDto;
  /** ISO 8601 when set. */
  matchDate: string | null;
  location: string | null;
  teamAScore: number | null;
  teamBScore: number | null;
  status: MatchStatus | null;
  roundId: string | null;
  roundNumber: number | null;
}
