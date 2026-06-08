import { PlayerAchievementType } from '../enums/player-achievement-type.enum';

export enum AchievementFeedVisibility {
  PROFILE_ONLY = 'PROFILE_ONLY',
  GLOBAL_FEED = 'GLOBAL_FEED',
}

type PlayerAchievementFeedConfigEntry = {
  readonly visibility: AchievementFeedVisibility;
  readonly feedRank: number;
};

export const PLAYER_ACHIEVEMENT_FEED_CONFIG: Record<
  PlayerAchievementType,
  PlayerAchievementFeedConfigEntry
> = {
  [PlayerAchievementType.MATCH_MVP]: {
    visibility: AchievementFeedVisibility.PROFILE_ONLY,
    feedRank: 0,
  },
  [PlayerAchievementType.HAT_TRICK]: {
    visibility: AchievementFeedVisibility.GLOBAL_FEED,
    feedRank: 40,
  },
  [PlayerAchievementType.PLAYMAKER]: {
    visibility: AchievementFeedVisibility.GLOBAL_FEED,
    feedRank: 30,
  },
  [PlayerAchievementType.ELITE_PERFORMANCE]: {
    visibility: AchievementFeedVisibility.GLOBAL_FEED,
    feedRank: 20,
  },
  [PlayerAchievementType.CLEAN_SHEET]: {
    visibility: AchievementFeedVisibility.GLOBAL_FEED,
    feedRank: 10,
  },
  [PlayerAchievementType.STRONG_PERFORMANCE]: {
    visibility: AchievementFeedVisibility.PROFILE_ONLY,
    feedRank: 0,
  },
  [PlayerAchievementType.MATCH_GOALS]: {
    visibility: AchievementFeedVisibility.PROFILE_ONLY,
    feedRank: 0,
  },
  [PlayerAchievementType.GOAL_CONTRIBUTION]: {
    visibility: AchievementFeedVisibility.PROFILE_ONLY,
    feedRank: 0,
  },
  [PlayerAchievementType.CLEAN_MATCH]: {
    visibility: AchievementFeedVisibility.PROFILE_ONLY,
    feedRank: 0,
  },
  [PlayerAchievementType.ABOVE_AVERAGE]: {
    visibility: AchievementFeedVisibility.PROFILE_ONLY,
    feedRank: 0,
  },
  [PlayerAchievementType.MATCH_WINNER]: {
    visibility: AchievementFeedVisibility.PROFILE_ONLY,
    feedRank: 0,
  },
};

export const GLOBAL_FEED_ACHIEVEMENT_TYPES = Object.entries(
  PLAYER_ACHIEVEMENT_FEED_CONFIG,
)
  .filter(
    ([, config]) => config.visibility === AchievementFeedVisibility.GLOBAL_FEED,
  )
  .map(([type]) => type as PlayerAchievementType);

export const GLOBAL_FEED_ACHIEVEMENT_TYPE_VALUES = [
  ...GLOBAL_FEED_ACHIEVEMENT_TYPES,
] as const;

export function isGlobalFeedAchievementType(
  achievementType: PlayerAchievementType,
): boolean {
  return (
    PLAYER_ACHIEVEMENT_FEED_CONFIG[achievementType].visibility ===
    AchievementFeedVisibility.GLOBAL_FEED
  );
}

export function isGlobalFeedAchievementTypeValue(value: string): boolean {
  return GLOBAL_FEED_ACHIEVEMENT_TYPE_VALUES.includes(
    value as (typeof GLOBAL_FEED_ACHIEVEMENT_TYPE_VALUES)[number],
  );
}

export function getFeedAchievementRank(
  achievementType: PlayerAchievementType,
): number {
  return PLAYER_ACHIEVEMENT_FEED_CONFIG[achievementType].feedRank;
}
