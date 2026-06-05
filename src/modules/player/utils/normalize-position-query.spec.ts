import { normalizePositionQuery } from './normalize-position-query';

describe('normalizePositionQuery', () => {
  it('returns undefined for empty or null input', () => {
    expect(normalizePositionQuery(undefined)).toBeUndefined();
    expect(normalizePositionQuery(null)).toBeUndefined();
    expect(normalizePositionQuery('')).toBeUndefined();
    expect(normalizePositionQuery([])).toBeUndefined();
  });

  it('wraps a single string value in an array', () => {
    expect(normalizePositionQuery('PIVO')).toEqual(['PIVO']);
  });

  it('splits comma-separated values', () => {
    expect(normalizePositionQuery('PIVO,GOLEIRO')).toEqual(['PIVO', 'GOLEIRO']);
  });

  it('flattens repeated query params into one array', () => {
    expect(normalizePositionQuery(['PIVO', 'GOLEIRO'])).toEqual([
      'PIVO',
      'GOLEIRO',
    ]);
  });

  it('trims whitespace around tokens', () => {
    expect(normalizePositionQuery(' PIVO , GOLEIRO ')).toEqual([
      'PIVO',
      'GOLEIRO',
    ]);
  });
});
