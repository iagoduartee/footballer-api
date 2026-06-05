import { computeOverallScore } from './compute-overall-score';

describe('computeOverallScore', () => {
  it('returns average rounded to one decimal place', () => {
    expect(computeOverallScore(4, 5, 3, 4)).toBe(4);
    expect(computeOverallScore(4, 4, 4, 5)).toBe(4.3);
    expect(computeOverallScore(5, 5, 5, 5)).toBe(5);
  });
});
