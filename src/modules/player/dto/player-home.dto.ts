import { TeamInvitationWithTeamPlayerDetailDto } from '../../team-invitation/dto/team-invitation-with-team-player-detail.dto';
import { TeamDetailWithPlayersDto } from '../../team/dto/team-detail-with-players.dto';
import { PlayerProfileDetailDto } from './player-profile-detail.dto';

export class PlayerHomeDto {
  player: PlayerProfileDetailDto;
  team: TeamDetailWithPlayersDto | null;
  pendingInvites: TeamInvitationWithTeamPlayerDetailDto[];
}
