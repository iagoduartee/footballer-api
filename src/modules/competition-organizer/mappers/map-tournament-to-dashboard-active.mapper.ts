import { Match } from '../../match/entities/match.entity';
import { Tournament } from '../../tournament/entities/tournament.entity';
import { CompetitionOrganizerDashboardActiveTournamentDto } from '../dto/competition-organizer-dashboard-active-tournament.dto';
import { mapMatchToDashboardRecentDto } from './map-match-to-dashboard-recent.mapper';
import { mapMatchToDashboardUpcomingDto } from './map-match-to-dashboard-upcoming.mapper';

export function mapTournamentToDashboardActiveDto(
  tournament: Tournament,
  upcomingMatches: Match[],
  recentMatches: Match[],
  approvedTeams: number,
): CompetitionOrganizerDashboardActiveTournamentDto {
  const dto = new CompetitionOrganizerDashboardActiveTournamentDto();
  dto.id = tournament.id;
  dto.name = tournament.name;
  dto.description = tournament.description;
  dto.city = tournament.city;
  dto.state = tournament.state;
  dto.startDate = tournament.startDate.toISOString();
  dto.endDate = tournament.endDate.toISOString();
  dto.organizerId = tournament.organizer.id;
  dto.status = tournament.status;
  dto.createdAt = tournament.createdAt.toISOString();
  dto.updatedAt = tournament.updatedAt.toISOString();
  dto.approvedTeams = approvedTeams;
  dto.upcomingMatches = upcomingMatches.map((match) =>
    mapMatchToDashboardUpcomingDto(match),
  );
  dto.recentMatches = recentMatches.map((match) =>
    mapMatchToDashboardRecentDto(match),
  );
  return dto;
}
