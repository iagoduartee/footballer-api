import { TeamInvitation } from '../../team-invitation/entities/team-invitation.entity';
import { CoachPendingInvitationDto } from '../dto/coach-pending-invitation.dto';

export function mapTeamInvitationToCoachPendingDto(
  invitation: TeamInvitation,
): CoachPendingInvitationDto {
  const dto = new CoachPendingInvitationDto();
  dto.id = invitation.id;
  dto.playerId = invitation.player.id;
  dto.playerName = invitation.player.user.name;
  dto.position = invitation.player.position;
  dto.status = invitation.status;
  dto.createdAt = invitation.createdAt;
  dto.respondedAt = invitation.respondedAt;
  dto.message = invitation.message;
  return dto;
}
