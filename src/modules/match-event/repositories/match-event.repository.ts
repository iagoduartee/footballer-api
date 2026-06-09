import { RepositoryOptions } from '../../../common/database/repository-options';
import { MatchEvent } from '../entities/match-event.entity';

export abstract class MatchEventRepository {
  abstract createMany(
    events: MatchEvent[],
    options?: RepositoryOptions,
  ): Promise<MatchEvent[]>;
  abstract findByMatchId(
    matchId: string,
    options?: RepositoryOptions,
  ): Promise<MatchEvent[]>;
}
