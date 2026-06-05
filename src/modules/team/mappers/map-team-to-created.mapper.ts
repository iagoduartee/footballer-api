import { TeamCreatedDto } from '../dto/team-created.dto';
import { Team } from '../entities/team.entity';

export function mapTeamToCreatedDto(team: Team): TeamCreatedDto {
  const dto = new TeamCreatedDto();
  dto.id = team.id;
  dto.name = team.name;
  dto.city = team.city;
  dto.state = team.state;
  dto.about = team.about;
  dto.coachId = team.coach.id;
  dto.ownerUserId = team.owner.id;
  return dto;
}
