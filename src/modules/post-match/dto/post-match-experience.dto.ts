import { PlayerAchievementType } from '../../player-achievement/enums/player-achievement-type.enum';
import { PlayerHomeMatchResult } from '../../player/enums/player-home-match-result.enum';

export class PostMatchExperienceAchievementDto {
  achievementType: PlayerAchievementType;
  value: number | null;
}

export class PostMatchExperienceProgressionDto {
  previousAverageRating: number | null;
  currentAverageRating: number | null;
  averageRatingIncreased: boolean;
  isNewHighestRating: boolean;
  highRatingStreakCount: number | null;
  winningStreakCount: number | null;
}

export class PostMatchExperienceDto {
  id: string;
  matchId: string;
  performanceTitle: string;
  playerName: string;
  playerTeamName: string;
  opponentTeamName: string;
  scoreFor: number;
  scoreAgainst: number;
  result: PlayerHomeMatchResult;
  tournamentName: string;
  matchDate: string | null;
  rating: number | null;
  isMvp: boolean;
  goals: number;
  assists: number;
  yellowCards: number;
  hasCleanSheet: boolean;
  achievements: PostMatchExperienceAchievementDto[];
  progression: PostMatchExperienceProgressionDto;
}
