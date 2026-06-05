import { PlayerAchievementType } from '../../player-achievement/enums/player-achievement-type.enum';

export class PlayerPublicProfileAchievementTotalDto {
  achievementType: PlayerAchievementType;
  count: number;
}
