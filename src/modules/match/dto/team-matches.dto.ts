import { MatchStatus } from '../enums/match-status.enum';

export class TeamMatchSummaryDto {
  id: string;
  tournamentId: string;
  tournamentName: string;
  teamAId: string;
  teamAName: string;
  teamAScore: number | null;
  teamAPrimaryColor: string | null;
  teamASecondaryColor: string | null;
  teamAAccentColor: string | null;
  teamBId: string;
  teamBName: string;
  teamBScore: number | null;
  teamBPrimaryColor: string | null;
  teamBSecondaryColor: string | null;
  teamBAccentColor: string | null;
  matchDate: string | null;
  location: string | null;
  status: MatchStatus;
}

export class TeamMatchesDto {
  recent: TeamMatchSummaryDto[];
  upcoming: TeamMatchSummaryDto[];
}
