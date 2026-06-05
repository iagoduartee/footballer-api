import { Match } from '../../match/entities/match.entity';
import { CompetitionOrganizerDashboardRecentMatchDto } from '../dto/competition-organizer-dashboard-recent-match.dto';

export function mapMatchToDashboardRecentDto(
  match: Match,
): CompetitionOrganizerDashboardRecentMatchDto {
  const dto = new CompetitionOrganizerDashboardRecentMatchDto();
  dto.id = match.id;
  dto.teamAId = match.teamA.id;
  dto.teamAName = match.teamA.name;
  dto.teamAScore = match.teamAScore;
  dto.teamBId = match.teamB.id;
  dto.teamBName = match.teamB.name;
  dto.teamBScore = match.teamBScore;
  dto.matchDate = match.matchDate ? match.matchDate.toISOString() : null;
  dto.location = match.location;
  return dto;
}
