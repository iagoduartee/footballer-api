import { TeamRegistrationDetailDto } from '../dto/team-registration-detail.dto';
import { TeamRegistration } from '../entities/team-registration.entity';

export function mapTeamRegistrationToDetailDto(
  registration: TeamRegistration,
): TeamRegistrationDetailDto {
  const dto = new TeamRegistrationDetailDto();
  dto.id = registration.id;
  dto.tournamentId = registration.tournament.id;
  dto.teamId = registration.team.id;
  dto.status = registration.status;
  return dto;
}
