export type ResolveGoalsConcededParams = {
  readonly playerTeamId: string;
  readonly teamAId: string;
  readonly teamBId: string;
  readonly teamAScore: number | null;
  readonly teamBScore: number | null;
};

/**
 * Opponent score for the player's team.
 * Null when the score is missing or the team is neither side of the match.
 */
export function resolveGoalsConceded(
  params: ResolveGoalsConcededParams,
): number | null {
  if (params.playerTeamId === params.teamAId) {
    return params.teamBScore ?? null;
  }
  if (params.playerTeamId === params.teamBId) {
    return params.teamAScore ?? null;
  }
  return null;
}
