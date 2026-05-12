import { TeamMembershipDetailDto } from '../dto/team-membership-detail.dto';
import { TeamMembership } from '../entities/team-membership.entity';

export function mapTeamMembershipToDetailDto(
  membership: TeamMembership,
): TeamMembershipDetailDto {
  const dto = new TeamMembershipDetailDto();
  dto.id = membership.id;
  dto.teamId = membership.team.id;
  dto.playerId = membership.player.id;
  dto.joinedAt = membership.joinedAt;
  dto.leftAt = membership.leftAt;
  return dto;
}
