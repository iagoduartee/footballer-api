import { PlayerHomeMatchResult } from '../enums/player-home-match-result.enum';
import { PlayerHomeRecentMatchOpponentDto } from './player-home-recent-match-opponent.dto';
import { PlayerHomeRecentMatchTournamentDto } from './player-home-recent-match-tournament.dto';

export class PlayerProfileMatchHistoryItemDto {
  matchId: string;
  /** ISO 8601 when set. */
  matchDate: string | null;
  opponent: PlayerHomeRecentMatchOpponentDto;
  tournament: PlayerHomeRecentMatchTournamentDto;
  result: PlayerHomeMatchResult;
  playerTeamScore: number;
  opponentScore: number;
  goals: number;
  assists: number;
  isMvp: boolean;
  systemRating?: number;
}
