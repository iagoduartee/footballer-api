export const SYSTEM_RATING_BASE = 6.0;
export const GOALS_WEIGHT = 0.7;
export const ASSISTS_WEIGHT = 0.5;
export const MVP_BONUS = 1.0;
export const YELLOW_CARD_PENALTY = 0.3;
export const RED_CARD_PENALTY = 1.5;

export type ComputeSystemRatingParams = {
  didPlay: boolean;
  goals: number;
  assists: number;
  isMvp: boolean;
  yellowCards: number;
  redCards: number;
};

export function computeSystemRating(
  params: ComputeSystemRatingParams,
): number | null {
  if (!params.didPlay) {
    return null;
  }
  const rawRating =
    SYSTEM_RATING_BASE +
    params.goals * GOALS_WEIGHT +
    params.assists * ASSISTS_WEIGHT +
    (params.isMvp ? MVP_BONUS : 0) -
    params.yellowCards * YELLOW_CARD_PENALTY -
    params.redCards * RED_CARD_PENALTY;
  return Math.round(rawRating * 10) / 10;
}
