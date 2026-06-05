import { computeSystemRating } from './compute-system-rating';

describe('computeSystemRating', () => {
  it('returns null when player did not play', () => {
    expect(
      computeSystemRating({
        didPlay: false,
        goals: 2,
        assists: 1,
        isMvp: true,
        yellowCards: 0,
        redCards: 0,
      }),
    ).toBeNull();
  });

  it('returns base rating when player played with no stat modifiers', () => {
    expect(
      computeSystemRating({
        didPlay: true,
        goals: 0,
        assists: 0,
        isMvp: false,
        yellowCards: 0,
        redCards: 0,
      }),
    ).toBe(6.0);
  });

  it('applies goals assists mvp and card penalties rounded to one decimal', () => {
    expect(
      computeSystemRating({
        didPlay: true,
        goals: 2,
        assists: 1,
        isMvp: true,
        yellowCards: 1,
        redCards: 0,
      }),
    ).toBe(8.6);
  });
});
