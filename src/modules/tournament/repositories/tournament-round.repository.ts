import { RepositoryOptions } from '../../../common/database/repository-options';
import { TournamentRound } from '../entities/tournament-round.entity';

export abstract class TournamentRoundRepository {
  abstract createMany(
    rounds: TournamentRound[],
    options?: RepositoryOptions,
  ): Promise<TournamentRound[]>;
  abstract findByTournamentId(tournamentId: string): Promise<TournamentRound[]>;
}
