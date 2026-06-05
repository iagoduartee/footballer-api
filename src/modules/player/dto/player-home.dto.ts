import { TeamInvitationWithTeamPlayerDetailDto } from '../../team-invitation/dto/team-invitation-with-team-player-detail.dto';
import { TeamDetailWithPlayersDto } from '../../team/dto/team-detail-with-players.dto';
import { PlayerHomeRecentMatchDto } from './player-home-recent-match.dto';
import { PlayerHomeStatsLast5MatchesDto } from './player-home-stats-last5-matches.dto';
import { PlayerProfileDetailDto } from './player-profile-detail.dto';

export class PlayerHomeDto {
  player: PlayerProfileDetailDto;
  team: TeamDetailWithPlayersDto | null;
  pendingInvites: TeamInvitationWithTeamPlayerDetailDto[];
  statsLast5Matches: PlayerHomeStatsLast5MatchesDto;
  recentMatches: PlayerHomeRecentMatchDto[];
}
