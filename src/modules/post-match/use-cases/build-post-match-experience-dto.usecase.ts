import { Injectable } from '@nestjs/common';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { GetPlayerAchievementsByMatchIdUseCase } from '../../player-achievement/use-cases/get-player-achievements-by-match-id.usecase';
import { PlayerStatsRepository } from '../../player-stats/repositories/player-stats.repository';
import { PostMatchExperienceDto } from '../dto/post-match-experience.dto';
import {
  extractHistoricalRatingsExcludingMatch,
  extractRecentRatingsNewestFirst,
  mapPostMatchExperienceToDto,
} from '../mappers/map-post-match-experience-to-dto';
import { PostMatchExperienceRepository } from '../repositories/post-match-experience.repository';

@Injectable()
export class BuildPostMatchExperienceDtoUseCase {
  constructor(
    private readonly postMatchExperienceRepository: PostMatchExperienceRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
    private readonly playerStatsRepository: PlayerStatsRepository,
    private readonly getPlayerAchievementsByMatchIdUseCase: GetPlayerAchievementsByMatchIdUseCase,
  ) {}

  async execute(
    experienceId: string,
    playerId: string,
  ): Promise<PostMatchExperienceDto | null> {
    const experience =
      await this.postMatchExperienceRepository.findById(experienceId);
    if (!experience) {
      return null;
    }
    const matchId = experience.match.id;
    const [stat, achievementsByPlayerId, playerStats, recentStats, allStats] =
      await Promise.all([
        this.matchPlayerStatRepository.findByMatchIdAndPlayerId(
          matchId,
          playerId,
        ),
        this.getPlayerAchievementsByMatchIdUseCase.execute(matchId),
        this.playerStatsRepository.findByPlayerId(playerId),
        this.matchPlayerStatRepository.findRecentFinishedByPlayerIdWhereDidPlay(
          playerId,
          20,
        ),
        this.matchPlayerStatRepository.findFinishedByPlayerIdWhereDidPlay(
          playerId,
        ),
      ]);
    if (!stat || !stat.didPlay) {
      return null;
    }
    stat.match = experience.match;
    const achievements = achievementsByPlayerId.get(playerId) ?? [];
    return mapPostMatchExperienceToDto({
      experience,
      stat,
      achievements,
      currentAverageRating: playerStats?.averageRating ?? null,
      recentRatingsNewestFirst: extractRecentRatingsNewestFirst(recentStats),
      historicalRatingsExcludingCurrent: extractHistoricalRatingsExcludingMatch(
        allStats,
        matchId,
      ),
      recentStatsForWinningStreak: recentStats,
    });
  }
}
