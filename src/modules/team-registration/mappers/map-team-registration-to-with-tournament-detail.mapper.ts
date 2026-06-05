import { mapTournamentToDetailDto } from '../../tournament/mappers/map-tournament-to-detail.mapper';
import { TeamRegistrationWithTournamentDetailDto } from '../dto/team-registration-with-tournament-detail.dto';
import { TeamRegistration } from '../entities/team-registration.entity';

export function mapTeamRegistrationToWithTournamentDetailDto(
  registration: TeamRegistration,
): TeamRegistrationWithTournamentDetailDto {
  const dto = new TeamRegistrationWithTournamentDetailDto();
  dto.id = registration.id;
  dto.status = registration.status;
  dto.tournament = mapTournamentToDetailDto(registration.tournament);
  return dto;
}
