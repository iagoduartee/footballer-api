import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchRepository } from '../../match/repositories/match.repository';
import { FinalizeMatchPersistenceOptions } from '../../match/types/finalize-match-persistence-options';
import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { PlayerStatsRepository } from '../../player-stats/repositories/player-stats.repository';
import { loadPreMatchAverageRatingsByPlayerIds } from '../../player-stats/utils/load-pre-match-average-ratings-by-player-ids';
import { PostMatchExperience } from '../entities/post-match-experience.entity';
import { PostMatchExperienceRepository } from '../repositories/post-match-experience.repository';

@Injectable()
export class CreatePostMatchExperiencesForFinishedMatchUseCase {
  constructor(
    private readonly matchRepository: MatchRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
    private readonly playerStatsRepository: PlayerStatsRepository,
    private readonly postMatchExperienceRepository: PostMatchExperienceRepository,
  ) {}

  async execute(
    matchId: string,
    options?: FinalizeMatchPersistenceOptions,
  ): Promise<PostMatchExperience[]> {
    const match = await this.matchRepository.findById(matchId, options);
    if (!match) {
      throw new NotFoundException('Match not found');
    }
    if (match.status !== MatchStatus.FINISHED) {
      throw new BadRequestException(
        'Post-match experiences can only be created for finished matches',
      );
    }
    const playedStats =
      await this.matchPlayerStatRepository.findByMatchIdWhereDidPlay(
        matchId,
        options,
      );
    if (playedStats.length === 0) {
      return [];
    }
    const existing = await this.postMatchExperienceRepository.findByMatchId(
      matchId,
      options,
    );
    const existingPlayerIds = new Set(
      existing.map((experience) => experience.player.id),
    );
    const statsToProcess = playedStats.filter(
      (stat) => !existingPlayerIds.has(stat.player.id),
    );
    if (statsToProcess.length === 0) {
      return existing;
    }
    const previousAverageByPlayerId =
      options?.preMatchAverageByPlayerId ??
      (await loadPreMatchAverageRatingsByPlayerIds(
        this.playerStatsRepository,
        statsToProcess.map((stat) => stat.player.id),
        options,
      ));
    const experiencesToCreate = statsToProcess.map((stat) =>
      this.buildExperience(matchId, stat, previousAverageByPlayerId),
    );
    const created = await this.postMatchExperienceRepository.createMany(
      experiencesToCreate,
      options,
    );
    return [...existing, ...created];
  }

  private buildExperience(
    matchId: string,
    stat: MatchPlayerStat,
    previousAverageByPlayerId: Map<string, number | null>,
  ): PostMatchExperience {
    const experience = new PostMatchExperience();
    experience.player = { id: stat.player.id } as PostMatchExperience['player'];
    experience.match = { id: matchId } as PostMatchExperience['match'];
    experience.previousAverageRating =
      previousAverageByPlayerId.get(stat.player.id) ?? null;
    experience.seenAt = null;
    return experience;
  }
}
