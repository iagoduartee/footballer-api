export class CoachMatchEvaluationPlayerStatDto {
  id: string;
  didPlay: boolean;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  isMvp: boolean;
  systemRating?: number;
}
