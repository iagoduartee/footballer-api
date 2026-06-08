import { TournamentRankingEntryDto } from './tournament-ranking-entry.dto';

export class TournamentRankingsDto {
  scorers: TournamentRankingEntryDto[];
  assists: TournamentRankingEntryDto[];
  mvps: TournamentRankingEntryDto[];
  ratings: TournamentRankingEntryDto[];
}
