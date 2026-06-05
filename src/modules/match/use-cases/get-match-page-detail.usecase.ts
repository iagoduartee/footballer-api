import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { PlayerAchievement } from '../../player-achievement/entities/player-achievement.entity';
import { GetPlayerAchievementsByMatchIdUseCase } from '../../player-achievement/use-cases/get-player-achievements-by-match-id.usecase';
import { PlayerProfileRepository } from '../../player/repositories/player-profile.repository';
import { Team } from '../../team/entities/team.entity';
import { mapTeamToSummaryDto } from '../../team/mappers/map-team-to-summary.mapper';
import { MatchPageDetailDto } from '../dto/match-page-detail.dto';
import { MatchPageDetailMyPlayerDto } from '../dto/match-page-detail-my-player.dto';
import { MatchPageDetailTeamRosterDto } from '../dto/match-page-detail-team-roster.dto';
import { mapMatchPlayerStatToPageDetailMvpDto } from '../mappers/map-match-player-stat-to-page-detail-mvp.dto';
import { mapMatchPlayerStatToPageDetailMyPlayerDto } from '../mappers/map-match-player-stat-to-page-detail-my-player.dto';
import { mapMatchPlayerStatToPageDetailPlayerDto } from '../mappers/map-match-player-stat-to-page-detail-player.dto';
import { mapMatchToPageDetailMatchDto } from '../mappers/map-match-to-page-detail-match.dto';
import { MatchRepository } from '../repositories/match.repository';

@Injectable()
export class GetMatchPageDetailUseCase {
  constructor(
    private readonly matchRepository: MatchRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly getPlayerAchievementsByMatchIdUseCase: GetPlayerAchievementsByMatchIdUseCase,
  ) {}

  async execute(matchId: string, userId?: string): Promise<MatchPageDetailDto> {
    const match = await this.matchRepository.findById(matchId);
    if (!match) {
      throw new NotFoundException('Match not found');
    }
    const [playedStats, achievementsByPlayerId, mvpStat] = await Promise.all([
      this.matchPlayerStatRepository.findByMatchIdWhereDidPlay(matchId),
      this.getPlayerAchievementsByMatchIdUseCase.execute(matchId),
      this.matchPlayerStatRepository.findByMatchIdWhereIsMvp(matchId),
    ]);
    const teamAStats = playedStats.filter((stat) => stat.team.id === match.teamA.id);
    const teamBStats = playedStats.filter((stat) => stat.team.id === match.teamB.id);
    const dto = new MatchPageDetailDto();
    dto.match = mapMatchToPageDetailMatchDto(match);
    dto.mvp = mvpStat ? mapMatchPlayerStatToPageDetailMvpDto(mvpStat) : null;
    dto.teamA = this.mapTeamRoster(match.teamA, teamAStats, achievementsByPlayerId);
    dto.teamB = this.mapTeamRoster(match.teamB, teamBStats, achievementsByPlayerId);
    dto.myPlayer = await this.resolveMyPlayer(
      matchId,
      userId,
      achievementsByPlayerId,
    );
    return dto;
  }

  private mapTeamRoster(
    team: Team,
    stats: MatchPlayerStat[],
    achievementsByPlayerId: Map<string, PlayerAchievement[]>,
  ): MatchPageDetailTeamRosterDto {
    const roster = new MatchPageDetailTeamRosterDto();
    roster.team = mapTeamToSummaryDto(team);
    roster.players = stats
      .map((stat) =>
        mapMatchPlayerStatToPageDetailPlayerDto(
          stat,
          achievementsByPlayerId.get(stat.player.id) ?? [],
        ),
      )
      .sort((left, right) => left.name.localeCompare(right.name));
    return roster;
  }

  private async resolveMyPlayer(
    matchId: string,
    userId: string | undefined,
    achievementsByPlayerId: Map<string, PlayerAchievement[]>,
  ): Promise<MatchPageDetailMyPlayerDto | null> {
    if (!userId) {
      return null;
    }
    const player = await this.playerProfileRepository.findByUserId(userId);
    if (!player) {
      return null;
    }
    const stat = await this.matchPlayerStatRepository.findByMatchIdAndPlayerId(
      matchId,
      player.id,
    );
    if (!stat) {
      return null;
    }
    return mapMatchPlayerStatToPageDetailMyPlayerDto(
      stat,
      achievementsByPlayerId.get(player.id) ?? [],
    );
  }
}
