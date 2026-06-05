import { DiscoverPlayersSort } from '../enums/discover-players-sort.enum';
import { PlayerPosition } from '../enums/player-position.enum';
import {
  buildDiscoverPlayerFilters,
  hasPlayerDiscoverFilters,
} from './build-discover-player-filters';

describe('buildDiscoverPlayerFilters', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-06-03T12:00:00Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('maps positions to canonical labels and maxAge to minBirthdate', () => {
    const filters = buildDiscoverPlayerFilters({
      q: 'joao',
      position: [PlayerPosition.PIVO, PlayerPosition.GOLEIRO],
      maxAge: 35,
      sort: DiscoverPlayersSort.NAME_ASC,
    });

    expect(filters).toMatchObject({
      q: 'joao',
      positionLabels: ['Pivo', 'Goleiro'],
      sort: DiscoverPlayersSort.NAME_ASC,
      minBirthdate: expect.any(Date),
    });
  });

  it('defaults sort to rating_desc', () => {
    const filters = buildDiscoverPlayerFilters({});
    expect(filters.sort).toBe(DiscoverPlayersSort.RATING_DESC);
  });
});

describe('hasPlayerDiscoverFilters', () => {
  it('returns true when any player filter is set', () => {
    expect(hasPlayerDiscoverFilters({ minRating: 6.5 })).toBe(true);
    expect(hasPlayerDiscoverFilters({ position: [PlayerPosition.FIXO] })).toBe(
      true,
    );
  });

  it('returns false when only sort is set', () => {
    expect(
      hasPlayerDiscoverFilters({ sort: DiscoverPlayersSort.RATING_DESC }),
    ).toBe(false);
  });

  it('returns false when input is empty', () => {
    expect(hasPlayerDiscoverFilters({})).toBe(false);
  });
});
