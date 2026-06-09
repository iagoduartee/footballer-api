import { Match } from '../../match/entities/match.entity';
import { resolveMatchFeedOccurredAt } from './resolve-match-feed-occurred-at';

describe('resolveMatchFeedOccurredAt', () => {
  const referenceDate = new Date('2026-06-09T15:00:00.000Z');

  it('uses match date when it is in the past', () => {
    const match = { matchDate: new Date('2026-06-01T12:00:00.000Z') } as Match;
    expect(resolveMatchFeedOccurredAt(match, referenceDate).toISOString()).toBe(
      '2026-06-01T12:00:00.000Z',
    );
  });

  it('clamps future scheduled match dates to the reference date', () => {
    const match = { matchDate: new Date('2026-06-20T12:00:00.000Z') } as Match;
    expect(resolveMatchFeedOccurredAt(match, referenceDate).toISOString()).toBe(
      referenceDate.toISOString(),
    );
  });

  it('falls back to reference date when match date is missing', () => {
    const match = { matchDate: null } as Match;
    expect(resolveMatchFeedOccurredAt(match, referenceDate).toISOString()).toBe(
      referenceDate.toISOString(),
    );
  });
});
