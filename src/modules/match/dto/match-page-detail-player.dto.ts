import { MatchPageDetailPlayerAchievementDto } from './match-page-detail-player-achievement.dto';

export class MatchPageDetailPlayerDto {
  playerId: string;
  name: string;
  position: string | null;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  rating?: number;
  achievements: MatchPageDetailPlayerAchievementDto[];
}
