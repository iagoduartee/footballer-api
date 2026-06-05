import { BrazilianState } from '../../tournament/enums/brazilian-state.enum';
import { DiscoverPlayersSort } from '../enums/discover-players-sort.enum';
import { PlayerProfile } from '../entities/player-profile.entity';

export type DiscoverPlayerProfilesFilters = {
  q?: string;
  positionLabels?: string[];
  minRating?: number;
  minGoals?: number;
  minAssists?: number;
  minBirthdate?: Date;
  city?: string;
  state?: BrazilianState;
  isAvailableForOffers?: boolean;
  onlyWithAchievements?: boolean;
  sort: DiscoverPlayersSort;
};

export type DiscoverPlayerProfileRow = {
  id: string;
  name: string;
  position: string | null;
  averageRating: number | null;
  totalGoals: number;
  totalAssists: number;
  mvpCount: number;
  teamName: string | null;
  birthdate: string;
  city: string | null;
  state: BrazilianState | null;
  isAvailableForOffers: boolean;
};

export type PlayerGlobalSearchRow = {
  id: string;
  name: string;
  position: string | null;
  averageRating: number | null;
  teamName: string | null;
};

export abstract class PlayerProfileRepository {
  abstract create(profile: PlayerProfile): Promise<PlayerProfile>;
  abstract findById(id: string): Promise<PlayerProfile | null>;
  abstract findByUserId(userId: string): Promise<PlayerProfile | null>;
  abstract searchByUserNameContains(
    fragment: string,
    limit: number,
  ): Promise<PlayerProfile[]>;
  abstract searchByNameForGlobal(
    fragment: string,
    limit: number,
  ): Promise<PlayerGlobalSearchRow[]>;
  abstract discover(
    filters: DiscoverPlayerProfilesFilters,
    limit: number,
  ): Promise<DiscoverPlayerProfileRow[]>;
  abstract countDiscover(filters: DiscoverPlayerProfilesFilters): Promise<number>;
}
