import { MatchStatus } from '../enums/match-status.enum';

export class MatchDetailDto {
  id: string;
  tournamentId: string;
  teamAId: string;
  teamBId: string;
  /** ISO 8601 when set. */
  matchDate: string | null;
  location: string | null;
  teamAScore: number | null;
  teamBScore: number | null;
  status: MatchStatus | null;
  roundId: string | null;
  roundNumber: number | null;
}
