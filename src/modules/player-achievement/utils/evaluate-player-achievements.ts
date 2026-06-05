import { PlayerAchievementType } from '../enums/player-achievement-type.enum';

export type EvaluatePlayerAchievementsStatInput = {
  didPlay: boolean;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  isMvp: boolean;
  systemRating: number | null;
};

export type EvaluatePlayerAchievementsMatchContext = {
  playerTeamScore: number;
  opponentScore: number;
};

export type EvaluatePlayerAchievementsInput = {
  stat: EvaluatePlayerAchievementsStatInput;
  preMatchAverageRating: number | null;
  matchContext: EvaluatePlayerAchievementsMatchContext;
};

export type EvaluatedPlayerAchievement = {
  type: PlayerAchievementType;
  value: number | null;
};

const ELITE_PERFORMANCE_MIN_RATING = 9;
const CLEAN_MATCH_MIN_RATING = 7;
const STAR_PERFORMANCE_MIN_RATING = 8.5;
const GOAL_CONTRIBUTION_MIN_TOTAL = 2;
const MATCH_TOP_SCORER_MIN_GOALS = 2;
const PLAYMAKER_MIN_ASSISTS = 2;

export function evaluatePlayerAchievements(
  input: EvaluatePlayerAchievementsInput,
): EvaluatedPlayerAchievement[] {
  const { stat, preMatchAverageRating, matchContext } = input;
  const achievements: EvaluatedPlayerAchievement[] = [];
  if (!stat.didPlay) {
    return achievements;
  }
  const systemRating = resolveNumericRating(stat.systemRating);
  const goalContribution = stat.goals + stat.assists;
  if (stat.isMvp) {
    achievements.push({ type: PlayerAchievementType.MATCH_MVP, value: null });
  }
  if (systemRating !== null && systemRating >= ELITE_PERFORMANCE_MIN_RATING) {
    achievements.push({
      type: PlayerAchievementType.ELITE_PERFORMANCE,
      value: null,
    });
  }
  if (goalContribution >= GOAL_CONTRIBUTION_MIN_TOTAL) {
    achievements.push({
      type: PlayerAchievementType.GOAL_CONTRIBUTION,
      value: goalContribution,
    });
  }
  if (stat.goals >= MATCH_TOP_SCORER_MIN_GOALS) {
    achievements.push({
      type: PlayerAchievementType.MATCH_TOP_SCORER,
      value: stat.goals,
    });
  }
  if (stat.assists >= PLAYMAKER_MIN_ASSISTS) {
    achievements.push({
      type: PlayerAchievementType.PLAYMAKER,
      value: stat.assists,
    });
  }
  if (
    stat.yellowCards === 0 &&
    stat.redCards === 0 &&
    systemRating !== null &&
    systemRating >= CLEAN_MATCH_MIN_RATING
  ) {
    achievements.push({ type: PlayerAchievementType.CLEAN_MATCH, value: null });
  }
  if (
    systemRating !== null &&
    preMatchAverageRating !== null &&
    systemRating > preMatchAverageRating
  ) {
    achievements.push({ type: PlayerAchievementType.ABOVE_AVERAGE, value: null });
  }
  if (matchContext.playerTeamScore > matchContext.opponentScore) {
    achievements.push({ type: PlayerAchievementType.MATCH_WINNER, value: null });
  }
  if (
    systemRating !== null &&
    systemRating >= STAR_PERFORMANCE_MIN_RATING &&
    goalContribution >= 1
  ) {
    achievements.push({
      type: PlayerAchievementType.STAR_PERFORMANCE,
      value: null,
    });
  }
  return achievements;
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
