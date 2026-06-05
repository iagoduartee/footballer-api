export class CompetitionOrganizerDashboardRecentMatchDto {
  id: string;
  teamAId: string;
  teamAName: string;
  teamAScore: number | null;
  teamBId: string;
  teamBName: string;
  teamBScore: number | null;
  /** ISO 8601 when set. */
  matchDate: string | null;
  location: string | null;
}
