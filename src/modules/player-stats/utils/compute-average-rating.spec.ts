import { computeAverageRating } from './compute-average-rating';

describe('computeAverageRating', () => {
  it('returns null when rating count is zero', () => {
    const actualRating = computeAverageRating(0, 0);

    expect(actualRating).toBeNull();
  });

  it('returns average rounded to one decimal place', () => {
    const actualRating = computeAverageRating(25.5, 3);

    expect(actualRating).toBe(8.5);
  });
});
