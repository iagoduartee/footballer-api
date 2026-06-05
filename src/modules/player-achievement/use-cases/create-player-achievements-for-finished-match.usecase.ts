import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MatchStatus } from '../../match/enums/match-status.enum';
import { Match } from '../../match/entities/match.entity';
import { MatchRepository } from '../../match/repositories/match.repository';
import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { MatchPlayerStatRepository } from '../../match-player-stats/repositories/match-player-stat.repository';
import { PlayerStatsRepository } from '../../player-stats/repositories/player-stats.repository';
import { resolvePlayerMatchContext } from '../../player/utils/player-home-match-stats';
import { PlayerAchievement } from '../entities/player-achievement.entity';
import { PlayerAchievementRepository } from '../repositories/player-achievement.repository';
import { evaluatePlayerAchievements } from '../utils/evaluate-player-achievements';

@Injectable()
export class CreatePlayerAchievementsForFinishedMatchUseCase {
  constructor(
    private readonly matchRepository: MatchRepository,
    private readonly matchPlayerStatRepository: MatchPlayerStatRepository,
    private readonly playerStatsRepository: PlayerStatsRepository,
    private readonly playerAchievementRepository: PlayerAchievementRepository,
  ) {}

  async execute(matchId: string): Promise<PlayerAchievement[]> {
    const match = await this.matchRepository.findById(matchId);
    if (!match) {
      throw new NotFoundException('Match not found');
    }
    if (match.status !== MatchStatus.FINISHED) {
      throw new BadRequestException(
        'Player achievements can only be created for finished matches',
      );
    }
    const stats = await this.matchPlayerStatRepository.findByMatchId(matchId);
    if (stats.length === 0) {
      return [];
    }
    const hydratedStats = stats.map((stat) => this.hydrateStatMatch(stat, match));
    const preMatchAverageByPlayerId =
      await this.loadPreMatchAverageRatings(hydratedStats);
    const evaluatedAchievements = hydratedStats.flatMap((stat) =>
      this.buildAchievementsForStat(
        stat,
        match,
        preMatchAverageByPlayerId.get(stat.player.id) ?? null,
      ),
    );
    const existing =
      await this.playerAchievementRepository.findByMatchId(matchId);
    const existingKeys = new Set(
      existing.map(
        (achievement) =>
          `${achievement.player.id}:${achievement.achievementType}`,
      ),
    );
    const achievementsToCreate = evaluatedAchievements.filter(
      (achievement) =>
        !existingKeys.has(
          `${achievement.player.id}:${achievement.achievementType}`,
        ),
    );
    if (achievementsToCreate.length === 0) {
      return existing;
    }
    const created =
      await this.playerAchievementRepository.createMany(achievementsToCreate);
    return [...existing, ...created];
  }

  private hydrateStatMatch(stat: MatchPlayerStat, match: Match): MatchPlayerStat {
    stat.match = match;
    return stat;
  }

  private async loadPreMatchAverageRatings(
    stats: MatchPlayerStat[],
  ): Promise<Map<string, number | null>> {
    const playerIds = [...new Set(stats.map((stat) => stat.player.id))];
    const ratings = new Map<string, number | null>();
    await Promise.all(
      playerIds.map(async (playerId) => {
        const playerStats =
          await this.playerStatsRepository.findByPlayerId(playerId);
        ratings.set(playerId, playerStats?.averageRating ?? null);
      }),
    );
    return ratings;
  }

  private buildAchievementsForStat(
    stat: MatchPlayerStat,
    match: Match,
    preMatchAverageRating: number | null,
  ): PlayerAchievement[] {
    const { playerTeamScore, opponentScore } = resolvePlayerMatchContext(stat);
    const evaluated = evaluatePlayerAchievements({
      stat: {
        didPlay: stat.didPlay,
        goals: stat.goals,
        assists: stat.assists,
        yellowCards: stat.yellowCards,
        redCards: stat.redCards,
        isMvp: stat.isMvp,
        systemRating: stat.systemRating,
      },
      preMatchAverageRating,
      matchContext: { playerTeamScore, opponentScore },
    });
    return evaluated.map((item) => {
      const achievement = new PlayerAchievement();
      achievement.player = { id: stat.player.id } as PlayerAchievement['player'];
      achievement.match = { id: match.id } as PlayerAchievement['match'];
      achievement.achievementType = item.type;
      achievement.value = item.value;
      return achievement;
    });
  }
}
