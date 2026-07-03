import { generateRoundRobinFixtures } from './generate-round-robin-fixtures.util';

describe('generateRoundRobinFixtures', () => {
  it('generates single-leg round robin pairings for four teams', () => {
    const fixtures = generateRoundRobinFixtures(['A', 'B', 'C', 'D']);
    expect(fixtures).toHaveLength(6);
    expect(fixtures.filter((fixture) => fixture.roundNumber === 1)).toEqual([
      { roundNumber: 1, homeTeamId: 'A', awayTeamId: 'D' },
      { roundNumber: 1, homeTeamId: 'B', awayTeamId: 'C' },
    ]);
    expect(fixtures.filter((fixture) => fixture.roundNumber === 2)).toEqual([
      { roundNumber: 2, homeTeamId: 'A', awayTeamId: 'C' },
      { roundNumber: 2, homeTeamId: 'D', awayTeamId: 'B' },
    ]);
    expect(fixtures.filter((fixture) => fixture.roundNumber === 3)).toEqual([
      { roundNumber: 3, homeTeamId: 'A', awayTeamId: 'B' },
      { roundNumber: 3, homeTeamId: 'C', awayTeamId: 'D' },
    ]);
  });

  it('returns empty fixtures when fewer than two teams are provided', () => {
    expect(generateRoundRobinFixtures(['A'])).toEqual([]);
    expect(generateRoundRobinFixtures([])).toEqual([]);
  });
});
