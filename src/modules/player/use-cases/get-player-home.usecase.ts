import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { TeamInvitationStatus } from '../../team-invitation/enums/team-invitation-status.enum';
import { mapTeamInvitationToWithTeamPlayerDetailDto } from '../../team-invitation/mappers/map-team-invitation-to-with-team-player-detail.mapper';
import { TeamInvitationRepository } from '../../team-invitation/repositories/team-invitation.repository';
import { TeamMembershipRepository } from '../../team-membership/repositories/team-membership.repository';
import { TeamDetailWithPlayersDto } from '../../team/dto/team-detail-with-players.dto';
import { mapTeamDetailWithPlayersDto } from '../../team/mappers/map-team-detail-with-players.mapper';
import { PlayerHomeDto } from '../dto/player-home.dto';
import { PlayerHomeStatsLast5MatchesDto } from '../dto/player-home-stats-last5-matches.dto';
import { PlayerProfile } from '../entities/player-profile.entity';
import { mapMatchPlayerStatToPlayerHomeRecentMatchDto } from '../mappers/map-match-player-stat-to-player-home-recent-match.dto';
import { mapPlayerProfileToDetailDto } from '../mappers/map-player-profile-detail.mapper';
import { PlayerProfileRepository } from '../repositories/player-profile.repository';
import {
  aggregateStatsLast5,
  emptyStatsLast5Matches,
} from '../utils/player-home-match-stats';

const RECENT_MATCHES_LIMIT = 10;

@Injectable()
export class GetPlayerHomeUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly teamMembershipRepository: TeamMembershipRepository,
    private readonly teamInvitationRepository: TeamInvitationRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
  ) {}

  async execute(playerProfileId: string): Promise<PlayerHomeDto> {
    const player = await this.playerProfileRepository.findById(playerProfileId);

    if (!player) {
      throw new NotFoundException('Player profile not found');
    }

    return this.createHomeDto(player);
  }

  async executeByUserId(userId: string): Promise<PlayerHomeDto> {
    const player = await this.playerProfileRepository.findByUserId(userId);

    if (!player) {
      throw new NotFoundException('Player profile not found');
    }

    return this.createHomeDto(player);
  }

  private async createHomeDto(player: PlayerProfile): Promise<PlayerHomeDto> {
    const [activeMembership, pendingInvitations, recentStats] = await Promise.all([
      this.teamMembershipRepository.findActiveByPlayerId(player.id),
      this.teamInvitationRepository.findByPlayerAndStatus(
        player.id,
        TeamInvitationStatus.PENDING,
      ),
      this.matchPlayerStatRepository.findRecentFinishedByPlayerIdWhereDidPlay(
        player.id,
        RECENT_MATCHES_LIMIT,
      ),
    ]);

    let team: TeamDetailWithPlayersDto | null = null;

    if (activeMembership) {
      const members = await this.teamMembershipRepository.findAllByTeamId(
        activeMembership.team.id,
      );
      team = mapTeamDetailWithPlayersDto(activeMembership.team, members);
    }

    const statsLast5Matches = new PlayerHomeStatsLast5MatchesDto();
    const aggregatedStats =
      recentStats.length > 0
        ? aggregateStatsLast5(recentStats)
        : emptyStatsLast5Matches();
    statsLast5Matches.goals = aggregatedStats.goals;
    statsLast5Matches.assists = aggregatedStats.assists;
    statsLast5Matches.matchCount = aggregatedStats.matchCount;
    statsLast5Matches.averageSystemRating = aggregatedStats.averageSystemRating;

    const dto = new PlayerHomeDto();
    dto.player = mapPlayerProfileToDetailDto(player);
    dto.team = team;
    dto.pendingInvites = pendingInvitations.map((invitation) =>
      mapTeamInvitationToWithTeamPlayerDetailDto(invitation),
    );
    dto.statsLast5Matches = statsLast5Matches;
    dto.recentMatches = recentStats.map((stat) =>
      mapMatchPlayerStatToPlayerHomeRecentMatchDto(stat, player.position),
    );

    return dto;
  }
}
