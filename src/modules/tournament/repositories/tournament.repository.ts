import { Tournament } from '../entities/tournament.entity';

export abstract class TournamentRepository {
  abstract findById(id: string): Promise<Tournament | null>;
}
