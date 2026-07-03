import { mapCoachProfileToDetailDto } from '../../coach/mappers/map-coach-profile-detail.mapper';
import { mapUserToPublicDto } from '../../user/mappers/map-user-to-public.mapper';
import { TeamDetailDto } from '../dto/team-detail.dto';
import { Team } from '../entities/team.entity';

export function mapTeamToDetailDto(team: Team): TeamDetailDto {
  const dto = new TeamDetailDto();
  dto.id = team.id;
  dto.name = team.name;
  dto.city = team.city;
  dto.state = team.state;
  dto.about = team.about;
  dto.primaryColor = team.primaryColor;
  dto.secondaryColor = team.secondaryColor;
  dto.accentColor = team.accentColor;
  dto.owner = mapUserToPublicDto(team.owner);
  dto.coach = mapCoachProfileToDetailDto(team.coach);
  return dto;
}
