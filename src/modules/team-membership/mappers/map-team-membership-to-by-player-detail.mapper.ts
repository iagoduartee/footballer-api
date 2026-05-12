import { mapPlayerProfileToDetailDto } from '../../player/mappers/map-player-profile-detail.mapper';
import { mapTeamToDetailDto } from '../../team/mappers/map-team-to-detail.mapper';
import { TeamMembershipByPlayerDetailDto } from '../dto/team-membership-by-player-detail.dto';
import { TeamMembership } from '../entities/team-membership.entity';

export function mapTeamMembershipToByPlayerDetailDto(
  membership: TeamMembership,
): TeamMembershipByPlayerDetailDto {
  const dto = new TeamMembershipByPlayerDetailDto();
  dto.id = membership.id;
  dto.joinedAt = membership.joinedAt;
  dto.leftAt = membership.leftAt;
  dto.team = mapTeamToDetailDto(membership.team);
  dto.player = mapPlayerProfileToDetailDto(membership.player);
  return dto;
}
