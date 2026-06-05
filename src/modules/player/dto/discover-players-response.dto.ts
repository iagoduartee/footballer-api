import { DiscoverPlayerProfileCardDto } from './discover-player-profile-card.dto';

export class DiscoverPlayersResponseDto {
  total: number;
  players: DiscoverPlayerProfileCardDto[];
}
