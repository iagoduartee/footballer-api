import { MatchEventType } from '../enums/match-event-type.enum';

export class MatchEventSummaryDto {
  id: string;
  type: MatchEventType;
  teamId: string;
  playerId: string;
  playerName: string;
  minute: number;
  relatedPlayerId: string | null;
  relatedPlayerName: string | null;
}
