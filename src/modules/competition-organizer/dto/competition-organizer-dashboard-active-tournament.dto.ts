import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { TournamentStatus } from '../../tournament/enums/tournament-status.enum';
import { CompetitionOrganizerDashboardRecentMatchDto } from './competition-organizer-dashboard-recent-match.dto';
import { CompetitionOrganizerDashboardUpcomingMatchDto } from './competition-organizer-dashboard-upcoming-match.dto';

export class CompetitionOrganizerDashboardActiveTournamentDto {
  id: string;
  name: string;
  description: string;
  city: string;
  state: BrazilianState;
  /** ISO 8601. */
  startDate: string;
  /** ISO 8601. */
  endDate: string;
  organizerId: string;
  status: TournamentStatus;
  /** ISO 8601. */
  createdAt: string;
  /** ISO 8601. */
  updatedAt: string;
  approvedTeams: number;
  upcomingMatches: CompetitionOrganizerDashboardUpcomingMatchDto[];
  recentMatches: CompetitionOrganizerDashboardRecentMatchDto[];
}
