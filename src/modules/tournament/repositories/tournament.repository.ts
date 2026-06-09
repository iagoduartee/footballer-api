import { Tournament } from '../entities/tournament.entity';
import { BrazilianState } from '../enums/brazilian-state.enum';
import { TournamentStatus } from '../enums/tournament-status.enum';

export type TournamentGlobalSearchRow = {
  id: string;
  name: string;
  city: string;
  state: BrazilianState;
  status: TournamentStatus;
};

export abstract class TournamentRepository {
  abstract create(tournament: Tournament): Promise<Tournament>;
  abstract save(tournament: Tournament): Promise<Tournament>;
  abstract findById(id: string): Promise<Tournament | null>;
  abstract findByOrganizerId(organizerId: string): Promise<Tournament[]>;
  abstract findInProgressByOrganizerId(
    organizerId: string,
  ): Promise<Tournament | null>;
  abstract searchUpcoming(
    filters: { name?: string; city?: string; state?: BrazilianState },
    limit: number,
  ): Promise<Tournament[]>;
  abstract searchByNameForGlobal(
    fragment: string,
    limit: number,
  ): Promise<TournamentGlobalSearchRow[]>;
  abstract listForGlobal(limit: number): Promise<TournamentGlobalSearchRow[]>;
}
