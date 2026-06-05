export interface MatchPlayerStatValueInput {
  playerId: string;
  didPlay: boolean;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  isMvp: boolean;
}
