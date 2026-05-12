import { PlayerProfileDetailDto } from '../../player/dto/player-profile-detail.dto';

export class TeamMembershipByTeamDetailDto {
  id: string;
  teamId: string;
  joinedAt: Date | null;
  leftAt: Date | null;
  player: PlayerProfileDetailDto;
}
