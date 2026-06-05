import { DiscoverPlayerProfileCardDto } from '../../player/dto/discover-player-profile-card.dto';
import { GlobalSearchCoachResultDto } from './global-search-coach-result.dto';
import { GlobalSearchTeamResultDto } from './global-search-team-result.dto';
import { GlobalSearchTournamentResultDto } from './global-search-tournament-result.dto';

export class GlobalSearchResponseDto {
  players: DiscoverPlayerProfileCardDto[];
  playersTotal: number;
  coaches: GlobalSearchCoachResultDto[];
  teams: GlobalSearchTeamResultDto[];
  tournaments: GlobalSearchTournamentResultDto[];
}
