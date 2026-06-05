import { TeamSummaryDto } from '../../team/dto/team-summary.dto';
import { MatchStatus } from '../enums/match-status.enum';
import { MatchPageDetailTournamentDto } from './match-page-detail-tournament.dto';

export class MatchPageDetailMatchDto {
  id: string;
  tournament: MatchPageDetailTournamentDto;
  /** ISO 8601 when set. */
  matchDate: string | null;
  location: string | null;
  status: MatchStatus | null;
  teamA: TeamSummaryDto;
  teamB: TeamSummaryDto;
  teamAScore: number | null;
  teamBScore: number | null;
}
