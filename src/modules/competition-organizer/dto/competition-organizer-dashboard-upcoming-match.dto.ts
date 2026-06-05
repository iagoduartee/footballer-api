export class CompetitionOrganizerDashboardUpcomingMatchDto {
  id: string;
  teamAId: string;
  teamAName: string;
  teamBId: string;
  teamBName: string;
  /** ISO 8601 when set. */
  matchDate: string | null;
  location: string | null;
}
