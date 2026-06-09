import { MatchEvent } from '../entities/match-event.entity';

export abstract class MatchEventRepository {
  abstract createMany(events: MatchEvent[]): Promise<MatchEvent[]>;
  abstract findByMatchId(matchId: string): Promise<MatchEvent[]>;
}
