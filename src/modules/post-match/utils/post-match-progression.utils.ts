import { PlayerAchievementType } from '../../player-achievement/enums/player-achievement-type.enum';

const PERFORMANCE_TITLE_PRIORITY: readonly PlayerAchievementType[] = [
  PlayerAchievementType.MATCH_MVP,
  PlayerAchievementType.ELITE_PERFORMANCE,
  PlayerAchievementType.HAT_TRICK,
  PlayerAchievementType.PLAYMAKER,
  PlayerAchievementType.STRONG_PERFORMANCE,
  PlayerAchievementType.CLEAN_SHEET,
  PlayerAchievementType.MATCH_WINNER,
];

const PERFORMANCE_TITLE_BY_TYPE: Partial<Record<PlayerAchievementType, string>> =
  {
    [PlayerAchievementType.MATCH_MVP]: 'MVP da Partida',
    [PlayerAchievementType.ELITE_PERFORMANCE]: 'Performance de Elite',
    [PlayerAchievementType.HAT_TRICK]: 'Hat-trick',
    [PlayerAchievementType.PLAYMAKER]: 'Garcom da Partida',
    [PlayerAchievementType.STRONG_PERFORMANCE]: 'Grande Atuacao',
    [PlayerAchievementType.CLEAN_SHEET]: 'Clean Sheet',
    [PlayerAchievementType.MATCH_WINNER]: 'Vitoria Conquistada',
  };

type BuildPerformanceTitleInput = {
  readonly isMvp: boolean;
  readonly rating: number | null;
  readonly achievementTypes: readonly PlayerAchievementType[];
};

export function buildPostMatchPerformanceTitle(
  input: BuildPerformanceTitleInput,
): string {
  if (input.isMvp) {
    return PERFORMANCE_TITLE_BY_TYPE[PlayerAchievementType.MATCH_MVP]!;
  }
  for (const type of PERFORMANCE_TITLE_PRIORITY) {
    if (input.achievementTypes.includes(type)) {
      const title = PERFORMANCE_TITLE_BY_TYPE[type];
      if (title) {
        return title;
      }
    }
  }
  if (input.rating != null && input.rating >= 8) {
    return 'Atuacao de Destaque';
  }
  if (input.rating != null && input.rating >= 7) {
    return 'Boa Atuacao';
  }
  return 'Relatorio da Partida';
}

const HIGH_RATING_THRESHOLD = 8;

export function computeHighRatingStreak(
  ratingsNewestFirst: readonly (number | null)[],
): number {
  let streak = 0;
  for (const rating of ratingsNewestFirst) {
    if (rating == null || rating < HIGH_RATING_THRESHOLD) {
      break;
    }
    streak += 1;
  }
  return streak;
}

export function computeIsNewHighestRating(
  currentRating: number | null,
  historicalRatings: readonly number[],
): boolean {
  if (currentRating == null) {
    return false;
  }
  const previousMax = historicalRatings.reduce(
    (max, rating) => Math.max(max, rating),
    Number.NEGATIVE_INFINITY,
  );
  if (!Number.isFinite(previousMax)) {
    return true;
  }
  return currentRating > previousMax;
}

export function resolveNumericRating(
  value: number | string | null | undefined,
): number | null {
  if (value == null) {
    return null;
  }
  const numericValue = typeof value === 'number' ? value : parseFloat(value);
  if (Number.isNaN(numericValue)) {
    return null;
  }
  return numericValue;
}
