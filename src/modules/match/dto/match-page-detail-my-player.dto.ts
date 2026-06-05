import { MatchPageDetailPlayerAchievementDto } from './match-page-detail-player-achievement.dto';

export class MatchPageDetailMyPlayerDto {
  name: string;
  teamId: string;
  teamName: string;
  rating?: number;
  achievements: MatchPageDetailPlayerAchievementDto[];
}
