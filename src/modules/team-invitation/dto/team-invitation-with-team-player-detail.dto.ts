import { PlayerProfileDetailDto } from '../../player/dto/player-profile-detail.dto';
import { TeamSummaryDto } from '../../team/dto/team-summary.dto';
import { TeamInvitationStatus } from '../enums/team-invitation-status.enum';

export class TeamInvitationWithTeamPlayerDetailDto {
  id: string;
  status: TeamInvitationStatus | null;
  createdAt: Date | null;
  respondedAt: Date | null;
  message: string | null;
  team: TeamSummaryDto;
  player: PlayerProfileDetailDto;
}
