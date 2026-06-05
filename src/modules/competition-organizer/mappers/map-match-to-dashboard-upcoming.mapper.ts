import { Match } from '../../match/entities/match.entity';
import { CompetitionOrganizerDashboardUpcomingMatchDto } from '../dto/competition-organizer-dashboard-upcoming-match.dto';

export function mapMatchToDashboardUpcomingDto(
  match: Match,
): CompetitionOrganizerDashboardUpcomingMatchDto {
  const dto = new CompetitionOrganizerDashboardUpcomingMatchDto();
  dto.id = match.id;
  dto.teamAId = match.teamA.id;
  dto.teamAName = match.teamA.name;
  dto.teamBId = match.teamB.id;
  dto.teamBName = match.teamB.name;
  dto.matchDate = match.matchDate ? match.matchDate.toISOString() : null;
  dto.location = match.location;
  return dto;
}
