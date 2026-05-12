import { TeamSummaryDto } from '../../team/dto/team-summary.dto';
import { PlayerProfileDetailDto } from './player-profile-detail.dto';

export class PlayerMeProfileDto {
  player: PlayerProfileDetailDto;
  team: TeamSummaryDto | null;
}
