import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { DiscoverPlayersSort } from '../enums/discover-players-sort.enum';
import { PlayerPosition } from '../enums/player-position.enum';
import { DiscoverPlayerProfilesFilters } from '../repositories/player-profile.repository';
import { computeMinBirthdateFromMaxAge } from './compute-age-from-birthdate';
import { toPlayerPositionLabel } from './player-position-label';

export type BuildDiscoverPlayerFiltersInput = {
  q?: string;
  position?: PlayerPosition[];
  minRating?: number;
  minGoals?: number;
  minAssists?: number;
  maxAge?: number;
  city?: string;
  state?: BrazilianState;
  isAvailableForOffers?: boolean;
  onlyWithAchievements?: boolean;
  sort?: DiscoverPlayersSort;
};

export function buildDiscoverPlayerFilters(
  input: BuildDiscoverPlayerFiltersInput,
): DiscoverPlayerProfilesFilters {
  const filters: DiscoverPlayerProfilesFilters = {
    q: input.q,
    minRating: input.minRating,
    minGoals: input.minGoals,
    minAssists: input.minAssists,
    city: input.city,
    state: input.state,
    isAvailableForOffers: input.isAvailableForOffers,
    onlyWithAchievements: input.onlyWithAchievements,
    sort: input.sort ?? DiscoverPlayersSort.RATING_DESC,
  };
  if (input.position && input.position.length > 0) {
    filters.positionLabels = input.position.map((position) =>
      toPlayerPositionLabel(position),
    );
  }
  if (input.maxAge != null) {
    filters.minBirthdate = computeMinBirthdateFromMaxAge(input.maxAge);
  }
  return filters;
}

export function hasPlayerDiscoverFilters(
  input: BuildDiscoverPlayerFiltersInput,
): boolean {
  return (
    (input.position != null && input.position.length > 0) ||
    input.minRating != null ||
    input.minGoals != null ||
    input.minAssists != null ||
    input.maxAge != null ||
    input.city != null ||
    input.state != null ||
    input.isAvailableForOffers != null ||
    input.onlyWithAchievements != null
  );
}
