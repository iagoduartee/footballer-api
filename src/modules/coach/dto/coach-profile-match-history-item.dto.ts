import { PlayerHomeMatchResult } from '../../player/enums/player-home-match-result.enum';
import { PlayerHomeRecentMatchOpponentDto } from '../../player/dto/player-home-recent-match-opponent.dto';
import { PlayerHomeRecentMatchTournamentDto } from '../../player/dto/player-home-recent-match-tournament.dto';
import { CoachProfileMatchHistoryMvpPlayerDto } from './coach-profile-match-history-mvp-player.dto';

export class CoachProfileMatchHistoryItemDto {
  matchId: string;
  /** ISO 8601 when set. */
  matchDate: string | null;
  opponent: PlayerHomeRecentMatchOpponentDto;
  tournament: PlayerHomeRecentMatchTournamentDto;
  result: PlayerHomeMatchResult;
  coachTeamScore: number;
  opponentScore: number;
  mvpPlayer: CoachProfileMatchHistoryMvpPlayerDto | null;
}
