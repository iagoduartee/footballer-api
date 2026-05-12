import { TeamInvitationDetailDto } from '../dto/team-invitation-detail.dto';
import { TeamInvitation } from '../entities/team-invitation.entity';

export function mapTeamInvitationToDetailDto(
  invitation: TeamInvitation,
): TeamInvitationDetailDto {
  const dto = new TeamInvitationDetailDto();
  dto.id = invitation.id;
  dto.teamId = invitation.team.id;
  dto.playerId = invitation.player.id;
  dto.status = invitation.status;
  dto.createdAt = invitation.createdAt;
  dto.respondedAt = invitation.respondedAt;
  dto.message = invitation.message;
  return dto;
}
