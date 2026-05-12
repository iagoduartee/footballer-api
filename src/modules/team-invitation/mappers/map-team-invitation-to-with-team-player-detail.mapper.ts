import { mapPlayerProfileToDetailDto } from '../../player/mappers/map-player-profile-detail.mapper';
import { mapTeamToSummaryDto } from '../../team/mappers/map-team-to-summary.mapper';
import { TeamInvitationWithTeamPlayerDetailDto } from '../dto/team-invitation-with-team-player-detail.dto';
import { TeamInvitation } from '../entities/team-invitation.entity';

export function mapTeamInvitationToWithTeamPlayerDetailDto(
  invitation: TeamInvitation,
): TeamInvitationWithTeamPlayerDetailDto {
  const dto = new TeamInvitationWithTeamPlayerDetailDto();
  dto.id = invitation.id;
  dto.status = invitation.status;
  dto.createdAt = invitation.createdAt;
  dto.respondedAt = invitation.respondedAt;
  dto.message = invitation.message;
  dto.team = mapTeamToSummaryDto(invitation.team);
  dto.player = mapPlayerProfileToDetailDto(invitation.player);
  return dto;
}
