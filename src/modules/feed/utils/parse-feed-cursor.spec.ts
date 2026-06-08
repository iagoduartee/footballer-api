import { buildFeedCursor, parseFeedCursor } from './parse-feed-cursor';

describe('parseFeedCursor', () => {
  it('returns null for empty cursor', () => {
    expect(parseFeedCursor(undefined)).toBeNull();
  });

  it('returns null for invalid cursor', () => {
    expect(parseFeedCursor('invalid')).toBeNull();
  });

  it('parses and rebuilds cursor', () => {
    const occurredAt = new Date('2026-06-05T12:00:00.000Z');
    const cursor = buildFeedCursor({ occurredAt, id: 'item-id' });
    const parsed = parseFeedCursor(cursor);
    expect(parsed).toEqual({ occurredAt, id: 'item-id' });
  });
});
