import { TeamSummaryDto } from '../../team/dto/team-summary.dto';
import { PlayerProfileMatchHistoryItemDto } from './player-profile-match-history-item.dto';
import { PlayerProfileDetailDto } from './player-profile-detail.dto';
import { PlayerProfileStatsDto } from './player-profile-stats.dto';
import { PlayerPublicProfileAchievementTotalDto } from './player-public-profile-achievement-total.dto';

export class PlayerMeProfileDto {
  player: PlayerProfileDetailDto;
  team: TeamSummaryDto | null;
  stats: PlayerProfileStatsDto;
  matchHistory: PlayerProfileMatchHistoryItemDto[];
  achievementTotals: PlayerPublicProfileAchievementTotalDto[];
}
