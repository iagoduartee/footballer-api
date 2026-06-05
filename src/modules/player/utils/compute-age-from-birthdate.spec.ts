import {
  computeAgeFromBirthdate,
  computeMinBirthdateFromMaxAge,
} from './compute-age-from-birthdate';

describe('compute-age-from-birthdate', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-06-03T12:00:00Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('computes full years of age', () => {
    expect(computeAgeFromBirthdate('2000-06-03')).toBe(26);
    expect(computeAgeFromBirthdate('2000-12-31')).toBe(25);
  });

  it('computes minimum birthdate for max age', () => {
    const minBirthdate = computeMinBirthdateFromMaxAge(35);
    expect(minBirthdate.getFullYear()).toBe(1991);
    expect(minBirthdate.getMonth()).toBe(5);
    expect(minBirthdate.getDate()).toBe(3);
  });
});
