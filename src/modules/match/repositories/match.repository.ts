import { Match } from '../entities/match.entity';

export abstract class MatchRepository {
  abstract findById(id: string): Promise<Match | null>;
}
