import { PlayerProfileDetailDto } from '../../player/dto/player-profile-detail.dto';
import { TeamDetailDto } from '../../team/dto/team-detail.dto';

export class TeamMembershipByPlayerDetailDto {
  id: string;
  joinedAt: Date | null;
  leftAt: Date | null;
  team: TeamDetailDto;
  player: PlayerProfileDetailDto;
}
