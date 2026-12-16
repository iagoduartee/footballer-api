import { resolveGoalsConceded } from './resolve-goals-conceded';

const matchSides = {
  teamAId: 'team-a',
  teamBId: 'team-b',
  teamAScore: 2,
  teamBScore: 0,
};

describe('resolveGoalsConceded', () => {
  it('uses team B score for a team A player', () => {
    expect(
      resolveGoalsConceded({ ...matchSides, playerTeamId: 'team-a' }),
    ).toBe(0);
  });

  it('uses team A score for a team B player', () => {
    expect(
      resolveGoalsConceded({ ...matchSides, playerTeamId: 'team-b' }),
    ).toBe(2);
  });

  it('returns null when the opponent score is missing', () => {
    expect(
      resolveGoalsConceded({
        ...matchSides,
        playerTeamId: 'team-a',
        teamBScore: null,
      }),
    ).toBeNull();
  });

  it('returns null when the player team is not in the match', () => {
    expect(
      resolveGoalsConceded({ ...matchSides, playerTeamId: 'other' }),
    ).toBeNull();
  });
});
