import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { PlayerStatsRepository } from '../../player-stats/repositories/player-stats.repository';
import { TeamSummaryDto } from '../../team/dto/team-summary.dto';
import { mapTeamToSummaryDto } from '../../team/mappers/map-team-to-summary.mapper';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { PlayerProfileDetailDto } from '../dto/player-profile-detail.dto';
import { PlayerProfileMatchHistoryItemDto } from '../dto/player-profile-match-history-item.dto';
import { PlayerProfileStatsDto } from '../dto/player-profile-stats.dto';
import { PlayerProfile } from '../entities/player-profile.entity';
import { mapMatchPlayerStatToProfileMatchHistoryItemDto } from './map-match-player-stat-to-profile-match-history-item.mapper';
import { mapPlayerProfileToDetailDto } from './map-player-profile-detail.mapper';
import { mapPlayerStatsToProfileStatsDto } from './map-player-stats-to-profile-stats.mapper';

export type PlayerProfileViewData = {
  player: PlayerProfileDetailDto;
  team: TeamSummaryDto | null;
  stats: PlayerProfileStatsDto;
  matchHistory: PlayerProfileMatchHistoryItemDto[];
};

export type BuildPlayerProfileViewDeps = {
  teamMembershipRepository: TeamMembershipRepository;
  playerStatsRepository: PlayerStatsRepository;
  matchPlayerStatRepository: MatchPlayerStatRepository;
};

export async function buildPlayerProfileView(
  player: PlayerProfile,
  deps: BuildPlayerProfileViewDeps,
): Promise<PlayerProfileViewData> {
  const [activeMembership, playerStats, matchHistoryStats] = await Promise.all([
    deps.teamMembershipRepository.findActiveByPlayerId(player.id),
    deps.playerStatsRepository.findByPlayerId(player.id),
    deps.matchPlayerStatRepository.findFinishedByPlayerIdWhereDidPlay(
      player.id,
    ),
  ]);
  return {
    player: mapPlayerProfileToDetailDto(player),
    team: activeMembership
      ? mapTeamToSummaryDto(activeMembership.team)
      : null,
    stats: mapPlayerStatsToProfileStatsDto(playerStats),
    matchHistory: matchHistoryStats.map((stat) =>
      mapMatchPlayerStatToProfileMatchHistoryItemDto(stat),
    ),
  };
}
