import { PlayerProfileDetailDto } from '../../player/dto/player-profile-detail.dto';
import { TeamDetailDto } from './team-detail.dto';

export class TeamDetailWithPlayersDto extends TeamDetailDto {
  players: PlayerProfileDetailDto[];
}
