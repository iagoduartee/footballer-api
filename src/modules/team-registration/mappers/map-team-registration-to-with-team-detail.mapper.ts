import { mapTeamToSummaryDto } from '../../team/mappers/map-team-to-summary.mapper';
import { TeamRegistrationWithTeamDetailDto } from '../dto/team-registration-with-team-detail.dto';
import { TeamRegistration } from '../entities/team-registration.entity';

export function mapTeamRegistrationToWithTeamDetailDto(
  registration: TeamRegistration,
): TeamRegistrationWithTeamDetailDto {
  const dto = new TeamRegistrationWithTeamDetailDto();
  dto.id = registration.id;
  dto.status = registration.status;
  dto.team = mapTeamToSummaryDto(registration.team);
  return dto;
}
