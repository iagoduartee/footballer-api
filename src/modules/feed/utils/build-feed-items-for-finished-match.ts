import { Match } from '../../match/entities/match.entity';
import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { PlayerAchievement } from '../../player-achievement/entities/player-achievement.entity';
import {
  getFeedAchievementRank,
  isGlobalFeedAchievementType,
} from '../../player-achievement/config/player-achievement-feed-config';
import { PlayerAchievementType } from '../../player-achievement/enums/player-achievement-type.enum';
import { resolvePlayerMatchContext } from '../../player/utils/player-home-match-stats';
import { FeedItem } from '../entities/feed-item.entity';
import { FeedEventPriority } from '../enums/feed-event-priority.enum';
import { FeedEventType } from '../enums/feed-event-type.enum';
import { buildFeedSourceKey } from './build-feed-source-key';
import { resolveFeedPlayerName } from './resolve-feed-player-name';
import { resolveMatchFeedOccurredAt } from './resolve-match-feed-occurred-at';

export type BuildFeedItemsInput = {
  match: Match;
  playedStats: MatchPlayerStat[];
  achievements: PlayerAchievement[];
};

export function buildFeedItemsForFinishedMatch(
  input: BuildFeedItemsInput,
): FeedItem[] {
  const occurredAt = resolveOccurredAt(input.match);
  const items: FeedItem[] = [];
  items.push(buildMatchResultItem(input.match, occurredAt));
  items.push(...buildMvpItems(input.playedStats, occurredAt));
  items.push(
    ...buildFeedAchievementItems(
      input.match,
      input.achievements,
      input.playedStats,
      occurredAt,
    ),
  );
  return items;
}

function resolveOccurredAt(match: Match): Date {
  return resolveMatchFeedOccurredAt(match);
}

function buildMatchResultItem(match: Match, occurredAt: Date): FeedItem {
  const item = new FeedItem();
  item.eventType = FeedEventType.MATCH_RESULT;
  item.priority = FeedEventPriority.HIGH;
  item.sourceKey = buildFeedSourceKey({
    eventType: FeedEventType.MATCH_RESULT,
    matchId: match.id,
  });
  item.occurredAt = occurredAt;
  item.match = { id: match.id } as FeedItem['match'];
  item.payload = {
    teamAId: match.teamA.id,
    teamAName: match.teamA.name,
    teamBId: match.teamB.id,
    teamBName: match.teamB.name,
    teamAScore: match.teamAScore,
    teamBScore: match.teamBScore,
    tournamentId: match.tournament.id,
    tournamentName: match.tournament.name,
    resultType: resolveMatchResultType(match.teamAScore, match.teamBScore),
  };
  return item;
}

function buildMvpItems(stats: MatchPlayerStat[], occurredAt: Date): FeedItem[] {
  return stats
    .filter((stat) => stat.isMvp)
    .map((stat) => {
      const context = resolvePlayerMatchContext(stat);
      const item = new FeedItem();
      item.eventType = FeedEventType.MVP_EARNED;
      item.priority = FeedEventPriority.HIGH;
      item.sourceKey = buildFeedSourceKey({
        eventType: FeedEventType.MVP_EARNED,
        matchId: stat.match.id,
        playerId: stat.player.id,
      });
      item.occurredAt = occurredAt;
      item.player = stat.player;
      item.team = stat.team;
      item.match = { id: stat.match.id } as FeedItem['match'];
      item.payload = {
        playerName: resolveFeedPlayerName(stat.player),
        teamName: stat.team.name,
        rating: resolveNumericRating(stat.systemRating),
        opponentTeamId: context.opponent.id,
        opponentTeamName: context.opponent.name,
        teamAId: stat.match.teamA.id,
        teamAName: stat.match.teamA.name,
        teamBId: stat.match.teamB.id,
        teamBName: stat.match.teamB.name,
        teamAScore: stat.match.teamAScore,
        teamBScore: stat.match.teamBScore,
        tournamentId: stat.match.tournament.id,
        tournamentName: stat.match.tournament.name,
      };
      return item;
    });
}

function buildFeedAchievementItems(
  match: Match,
  achievements: PlayerAchievement[],
  playedStats: MatchPlayerStat[],
  occurredAt: Date,
): FeedItem[] {
  const nameByPlayerId = new Map(
    playedStats.map((stat) => [stat.player.id, resolveFeedPlayerName(stat.player)]),
  );
  const teamNameByPlayerId = new Map(
    playedStats.map((stat) => [stat.player.id, stat.team.name]),
  );
  const bestAchievementByPlayerId = new Map<string, PlayerAchievement>();
  for (const achievement of achievements) {
    if (
      achievement.achievementType === PlayerAchievementType.MATCH_MVP ||
      !isGlobalFeedAchievementType(achievement.achievementType)
    ) {
      continue;
    }
    const playerId = achievement.player.id;
    const currentBest = bestAchievementByPlayerId.get(playerId);
    if (
      !currentBest ||
      getFeedAchievementRank(achievement.achievementType) >
        getFeedAchievementRank(currentBest.achievementType)
    ) {
      bestAchievementByPlayerId.set(playerId, achievement);
    }
  }
  return [...bestAchievementByPlayerId.values()].map((achievement) => {
    const item = new FeedItem();
    item.eventType = FeedEventType.ACHIEVEMENT_UNLOCKED;
    item.priority = FeedEventPriority.MEDIUM;
    item.sourceKey = buildFeedSourceKey({
      eventType: FeedEventType.ACHIEVEMENT_UNLOCKED,
      matchId: achievement.match.id,
      playerId: achievement.player.id,
      suffix: achievement.achievementType,
    });
    item.occurredAt = occurredAt;
    item.player = achievement.player;
    item.match = { id: achievement.match.id } as FeedItem['match'];
    item.payload = {
      achievementType: achievement.achievementType,
      playerName: nameByPlayerId.get(achievement.player.id) ?? 'Jogador',
      value: achievement.value,
      tournamentId: match.tournament.id,
      tournamentName: match.tournament.name,
      teamName: teamNameByPlayerId.get(achievement.player.id) ?? null,
      teamAName: match.teamA.name,
      teamBName: match.teamB.name,
      teamAScore: match.teamAScore,
      teamBScore: match.teamBScore,
    };
    return item;
  });
}

function resolveMatchResultType(
  teamAScore: number | null,
  teamBScore: number | null,
): 'WIN' | 'DRAW' | 'UNKNOWN' {
  if (teamAScore === null || teamBScore === null) {
    return 'UNKNOWN';
  }
  if (teamAScore === teamBScore) {
    return 'DRAW';
  }
  return 'WIN';
}

function resolveNumericRating(value: number | string | null): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  const numericValue = typeof value === 'number' ? value : parseFloat(value);
  if (Number.isNaN(numericValue)) {
    return null;
  }
  return numericValue;
}
