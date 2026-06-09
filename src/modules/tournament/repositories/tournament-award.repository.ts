import { TournamentAward } from '../entities/tournament-award.entity';
import { TournamentAwardType } from '../enums/tournament-award-type.enum';

export abstract class TournamentAwardRepository {
  abstract createMany(awards: TournamentAward[]): Promise<TournamentAward[]>;
  abstract findByTournamentId(tournamentId: string): Promise<TournamentAward[]>;
  abstract findByPlayerId(playerId: string): Promise<TournamentAward[]>;
  abstract findByTournamentIdAndType(
    tournamentId: string,
    type: TournamentAwardType,
  ): Promise<TournamentAward | null>;
}
