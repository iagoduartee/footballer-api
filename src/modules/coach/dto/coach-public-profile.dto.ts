import { PlayerProfileDetailDto } from '../../player/dto/player-profile-detail.dto';
import { TeamSummaryDto } from '../../team/dto/team-summary.dto';
import { CoachProfileDetailDto } from './coach-profile-detail.dto';
import { CoachProfileMatchHistoryItemDto } from './coach-profile-match-history-item.dto';
import { CoachProfileStatsDto } from './coach-profile-stats.dto';

export class CoachPublicProfileDto {
  coach: CoachProfileDetailDto;
  team: TeamSummaryDto | null;
  roster: PlayerProfileDetailDto[];
  stats: CoachProfileStatsDto;
  matchHistory: CoachProfileMatchHistoryItemDto[];
}
