import { TeamSummaryDto } from '../../team/dto/team-summary.dto';
import { PlayerProfileMatchHistoryItemDto } from './player-profile-match-history-item.dto';
import { PlayerProfileDetailDto } from './player-profile-detail.dto';
import { PlayerProfileStatsDto } from './player-profile-stats.dto';
import { PlayerPublicProfileAchievementTotalDto } from './player-public-profile-achievement-total.dto';
import { PlayerPublicProfileCoachEvaluationAveragesDto } from './player-public-profile-coach-evaluation-averages.dto';
import { PlayerTournamentAwardDto } from './player-tournament-award.dto';

export class PlayerPublicProfileDto {
  player: PlayerProfileDetailDto;
  team: TeamSummaryDto | null;
  stats: PlayerProfileStatsDto;
  recentMatches: PlayerProfileMatchHistoryItemDto[];
  coachEvaluationAverages: PlayerPublicProfileCoachEvaluationAveragesDto | null;
  achievementTotals: PlayerPublicProfileAchievementTotalDto[];
  tournamentAwards: PlayerTournamentAwardDto[];
}
