import { RepositoryOptions } from '../../../common/database/repository-options';
import { Match } from '../entities/match.entity';
import { MatchStatus } from '../enums/match-status.enum';

export abstract class MatchRepository {
  abstract create(match: Match, options?: RepositoryOptions): Promise<Match>;
  abstract createMany(matches: Match[], options?: RepositoryOptions): Promise<Match[]>;
  abstract save(match: Match, options?: RepositoryOptions): Promise<Match>;
  abstract findById(
    id: string,
    options?: RepositoryOptions,
  ): Promise<Match | null>;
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
  abstract countByTournamentIdAndStatus(
    tournamentId: string,
    status: MatchStatus,
  ): Promise<number>;
  abstract countUnresolvedByTournamentId(tournamentId: string): Promise<number>;
  abstract cancelUnresolvedByTournamentId(tournamentId: string): Promise<number>;
  abstract findFinishedByCoachId(coachProfileId: string): Promise<Match[]>;
  abstract findRecentByTeamId(
    teamId: string,
    limit: number,
  ): Promise<Match[]>;
  abstract findUpcomingByTeamId(
    teamId: string,
    limit: number,
  ): Promise<Match[]>;
}
