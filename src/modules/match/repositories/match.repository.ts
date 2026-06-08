import { Match } from '../entities/match.entity';

export abstract class MatchRepository {
  abstract create(match: Match): Promise<Match>;
  abstract save(match: Match): Promise<Match>;
  abstract findById(id: string): Promise<Match | null>;
  abstract findAllByTournamentId(tournamentId: string): Promise<Match[]>;
  abstract findUpcomingByTournamentId(
    tournamentId: string,
    limit: number,
  ): Promise<Match[]>;
  abstract findRecentByTournamentId(
    tournamentId: string,
    limit: number,
  ): Promise<Match[]>;
  abstract countByTournamentIds(
    tournamentIds: string[],
  ): Promise<Map<string, number>>;
  abstract findFinishedByCoachId(coachProfileId: string): Promise<Match[]>;
}
