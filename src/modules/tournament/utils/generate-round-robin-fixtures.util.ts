export type RoundRobinFixture = {
  readonly roundNumber: number;
  readonly homeTeamId: string;
  readonly awayTeamId: string;
};

/**
 * Generates single-leg round-robin pairings using the circle method.
 * Each team plays every other team exactly once.
 */
export function generateRoundRobinFixtures(
  teamIds: readonly string[],
): RoundRobinFixture[] {
  if (teamIds.length < 2) {
    return [];
  }
  const rotatingTeams: Array<string | null> = [...teamIds];
  if (rotatingTeams.length % 2 !== 0) {
    rotatingTeams.push(null);
  }
  const teamCount = rotatingTeams.length;
  const roundCount = teamCount - 1;
  const matchesPerRound = teamCount / 2;
  const fixtures: RoundRobinFixture[] = [];
  for (let roundIndex = 0; roundIndex < roundCount; roundIndex++) {
    for (let pairIndex = 0; pairIndex < matchesPerRound; pairIndex++) {
      const homeTeamId = rotatingTeams[pairIndex];
      const awayTeamId = rotatingTeams[teamCount - 1 - pairIndex];
      if (!homeTeamId || !awayTeamId) {
        continue;
      }
      fixtures.push({
        roundNumber: roundIndex + 1,
        homeTeamId,
        awayTeamId,
      });
    }
    const fixedTeam = rotatingTeams[0];
    const rest = rotatingTeams.slice(1);
    const lastTeam = rest.pop();
    if (!lastTeam) {
      continue;
    }
    rest.unshift(lastTeam);
    rotatingTeams.splice(0, rotatingTeams.length, fixedTeam, ...rest);
  }
  return fixtures;
}
