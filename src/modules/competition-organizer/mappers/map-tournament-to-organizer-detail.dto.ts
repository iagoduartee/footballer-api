import { Tournament } from '../../tournament/entities/tournament.entity';
import { mapTournamentToDetailDto } from '../../tournament/mappers/map-tournament-to-detail.mapper';
import { OrganizerTournamentDetailDto } from '../dto/organizer-tournament-detail.dto';

export function mapTournamentToOrganizerDetailDto(
  tournament: Tournament,
  counts: { totalMatches: number; approvedTeams: number },
): OrganizerTournamentDetailDto {
  const base = mapTournamentToDetailDto(tournament);
  const dto = new OrganizerTournamentDetailDto();
  Object.assign(dto, base);
  dto.totalMatches = counts.totalMatches;
  dto.approvedTeams = counts.approvedTeams;
  return dto;
}
