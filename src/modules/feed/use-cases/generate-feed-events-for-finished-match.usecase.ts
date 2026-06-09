import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { MatchRepository } from '../../match/repositories/match.repository';
import { FinalizeMatchPersistenceOptions } from '../../match/types/finalize-match-persistence-options';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { PlayerAchievementRepository } from '../../player-achievement/repositories/player-achievement.repository';
import { FeedItem } from '../entities/feed-item.entity';
import { FeedItemRepository } from '../repositories/feed-item.repository';
import { buildFeedItemsForFinishedMatch } from '../utils/build-feed-items-for-finished-match';

@Injectable()
export class GenerateFeedEventsForFinishedMatchUseCase {
  constructor(
    private readonly matchRepository: MatchRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
    private readonly playerAchievementRepository: PlayerAchievementRepository,
    private readonly feedItemRepository: FeedItemRepository,
  ) {}

  async execute(
    matchId: string,
    options?: FinalizeMatchPersistenceOptions,
  ): Promise<FeedItem[]> {
    const match = await this.matchRepository.findById(matchId, options);
    if (!match) {
      throw new NotFoundException('Match not found');
    }
    if (match.status !== MatchStatus.FINISHED) {
      throw new BadRequestException(
        'Feed events can only be generated for finished matches',
      );
    }
    const playedStats = (
      await this.matchPlayerStatRepository.findByMatchIdWhereDidPlay(
        matchId,
        options,
      )
    ).map((stat) => this.hydrateStatMatch(stat, match));
    const achievements = await this.playerAchievementRepository.findByMatchId(
      matchId,
      options,
    );
    const candidates = buildFeedItemsForFinishedMatch({
      match,
      playedStats,
      achievements,
    });
    const sourceKeys = candidates.map((item) => item.sourceKey);
    const existing = await this.feedItemRepository.findBySourceKeys(
      sourceKeys,
      options,
    );
    const existingKeys = new Set(existing.map((item) => item.sourceKey));
    const toCreate = candidates.filter((item) => !existingKeys.has(item.sourceKey));
    if (toCreate.length === 0) {
      return existing;
    }
    const created = await this.feedItemRepository.createMany(toCreate, options);
    return [...existing, ...created];
  }

  private hydrateStatMatch<T extends { match?: unknown }>(
    stat: T,
    match: NonNullable<Awaited<ReturnType<MatchRepository['findById']>>>,
  ): T {
    stat.match = match;
    return stat;
  }
}
