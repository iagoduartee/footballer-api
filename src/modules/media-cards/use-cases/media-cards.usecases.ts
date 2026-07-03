import { Injectable } from '@nestjs/common';
import { NotFoundException } from '@nestjs/common';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { PlayerProfileRepository } from '../../player/repositories/player-profile.repository';
import { PostMatchExperienceDto } from '../../post-match/dto/post-match-experience.dto';
import { PostMatchExperienceRepository } from '../../post-match/repositories/post-match-experience.repository';
import { BuildPostMatchExperienceDtoUseCase } from '../../post-match/use-cases/build-post-match-experience-dto.usecase';
import { MediaCardTeamPerformanceDto, MediaCardTeamSummaryDto } from '../dto/media-card-team-performance.dto';

@Injectable()
export class GetLatestPostMatchMediaCardUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly postMatchExperienceRepository: PostMatchExperienceRepository,
    private readonly buildPostMatchExperienceDtoUseCase: BuildPostMatchExperienceDtoUseCase,
  ) {}

  async executeByUserId(userId: string): Promise<PostMatchExperienceDto | null> {
    const player = await this.playerProfileRepository.findByUserId(userId);
    if (!player) {
      return null;
    }
    const experience =
      await this.postMatchExperienceRepository.findLatestByPlayerId(player.id);
    if (!experience) {
      return null;
    }
    return this.buildPostMatchExperienceDtoUseCase.execute(
      experience.id,
      player.id,
    );
  }
}

@Injectable()
export class ListPlayerMediaCardTeamsUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
  ) {}

  async executeByUserId(userId: string): Promise<MediaCardTeamSummaryDto[]> {
    const player = await this.playerProfileRepository.findByUserId(userId);
    if (!player) {
      throw new NotFoundException('Player profile not found');
    }
    const rows = await this.matchPlayerStatRepository.findMediaCardTeamsByPlayerId(
      player.id,
    );
    return rows.map((row) => {
      const dto = new MediaCardTeamSummaryDto();
      dto.id = row.teamId;
      dto.name = row.teamName;
      dto.primaryColor = row.primaryColor;
      dto.secondaryColor = row.secondaryColor;
      dto.accentColor = row.accentColor;
      dto.matchesPlayed = row.matchesPlayed;
      return dto;
    });
  }
}

@Injectable()
export class GetPlayerTeamPerformanceMediaCardUseCase {
  constructor(
    private readonly playerProfileRepository: PlayerProfileRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
  ) {}

  async executeByUserId(
    userId: string,
    teamId: string,
  ): Promise<MediaCardTeamPerformanceDto> {
    const player = await this.playerProfileRepository.findByUserId(userId);
    if (!player) {
      throw new NotFoundException('Player profile not found');
    }
    const teams =
      await this.matchPlayerStatRepository.findMediaCardTeamsByPlayerId(
        player.id,
      );
    const team = teams.find((item) => item.teamId === teamId);
    if (!team) {
      throw new NotFoundException('Team stats not found for player');
    }
    const stats =
      await this.matchPlayerStatRepository.aggregateStatsByPlayerIdAndTeamId(
        player.id,
        teamId,
      );
    if (!stats) {
      throw new NotFoundException('Team stats not found for player');
    }
    const dto = new MediaCardTeamPerformanceDto();
    dto.playerName = player.user.name;
    dto.playerPosition = player.position;
    dto.team = {
      id: team.teamId,
      name: team.teamName,
      primaryColor: team.primaryColor,
      secondaryColor: team.secondaryColor,
      accentColor: team.accentColor,
    };
    dto.stats = {
      matchesPlayed: stats.matchesPlayed,
      totalGoals: stats.totalGoals,
      totalAssists: stats.totalAssists,
      averageRating: stats.averageRating,
      bestRating: stats.bestRating,
      mvpCount: stats.mvpCount,
    };
    return dto;
  }
}
