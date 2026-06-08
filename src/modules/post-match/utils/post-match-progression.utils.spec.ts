import {
  computeHighRatingStreak,
  computeIsNewHighestRating,
} from './post-match-progression.utils';

describe('post-match progression utils', () => {
  describe('computeHighRatingStreak', () => {
    it('counts consecutive ratings at or above 8.0 from newest first', () => {
      expect(computeHighRatingStreak([8.2, 8.5, 7.9, 9.0])).toBe(2);
    });

    it('returns zero when the latest rating is below threshold', () => {
      expect(computeHighRatingStreak([7.9, 9.0, 8.5])).toBe(0);
    });
  });

  describe('computeIsNewHighestRating', () => {
    it('returns true when current rating exceeds all previous ratings', () => {
      expect(computeIsNewHighestRating(9.1, [7.5, 8.0, 8.8])).toBe(true);
    });

    it('returns false when current rating is not a new high', () => {
      expect(computeIsNewHighestRating(8.0, [7.5, 8.5])).toBe(false);
    });

    it('returns true for the first rated match', () => {
      expect(computeIsNewHighestRating(7.0, [])).toBe(true);
    });
  });
});
