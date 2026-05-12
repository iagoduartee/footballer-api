import { mapPlayerProfileToDetailDto } from '../../player/mappers/map-player-profile-detail.mapper';
import { TeamMembershipByTeamDetailDto } from '../dto/team-membership-by-team-detail.dto';
import { TeamMembership } from '../entities/team-membership.entity';

export function mapTeamMembershipToByTeamDetailDto(
  membership: TeamMembership,
): TeamMembershipByTeamDetailDto {
  const dto = new TeamMembershipByTeamDetailDto();
  dto.id = membership.id;
  dto.teamId = membership.team.id;
  dto.joinedAt = membership.joinedAt;
  dto.leftAt = membership.leftAt;
  dto.player = mapPlayerProfileToDetailDto(membership.player);
  return dto;
}
