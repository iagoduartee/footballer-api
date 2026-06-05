import { TournamentDetailDto } from '../../tournament/dto/tournament-detail.dto';
import { CompetitionOrganizerDashboardActiveTournamentDto } from './competition-organizer-dashboard-active-tournament.dto';
import { CompetitionOrganizerDetailDto } from './competition-organizer-detail.dto';

export class CompetitionOrganizerDashboardDto {
  organizer: CompetitionOrganizerDetailDto;
  tournaments: TournamentDetailDto[];
  activeTournament: CompetitionOrganizerDashboardActiveTournamentDto | null;
}
