import { PlayerHomeMatchResult } from '../enums/player-home-match-result.enum';
import { PlayerHomeRecentMatchOpponentDto } from './player-home-recent-match-opponent.dto';
import { PlayerHomeRecentMatchTournamentDto } from './player-home-recent-match-tournament.dto';

export class PlayerHomeRecentMatchDto {
  matchId: string;
  /** ISO 8601 when set. */
  matchDate: string | null;
  opponent: PlayerHomeRecentMatchOpponentDto;
  isHome: boolean;
  tournament: PlayerHomeRecentMatchTournamentDto;
  result: PlayerHomeMatchResult;
  playerTeamScore: number;
  opponentScore: number;
  position: string | null;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  isMvp: boolean;
  systemRating?: number;
}
