import { TournamentRankingEntryDto } from './tournament-ranking-entry.dto';

export class TournamentHighlightPlayerDto {
  playerId: string;
  playerName: string;
  teamId: string;
  teamName: string;
  rating: number;
  matchLabel: string;
  occurredAt: string;
}

export class TournamentHighlightTeamDto {
  teamId: string;
  teamName: string;
  matchCount: number;
}

export class TournamentHighlightsDto {
  hotPlayer: TournamentRankingEntryDto | null;
  topPerformance: TournamentHighlightPlayerDto | null;
  latestMvp: TournamentHighlightPlayerDto | null;
  mostActiveTeam: TournamentHighlightTeamDto | null;
}
