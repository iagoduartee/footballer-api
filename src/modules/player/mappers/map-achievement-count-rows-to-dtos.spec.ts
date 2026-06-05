import { PlayerAchievementType } from '../../player-achievement/enums/player-achievement-type.enum';
import { mapAchievementCountRowsToDtos } from './map-achievement-count-rows-to-dtos';

describe('mapAchievementCountRowsToDtos', () => {
  it('maps each row to a dto with achievement type and count', () => {
    const result = mapAchievementCountRowsToDtos([
      { achievementType: PlayerAchievementType.GOAL_CONTRIBUTION, count: 5 },
    ]);

    expect(result).toHaveLength(1);
    expect(result[0].achievementType).toBe(
      PlayerAchievementType.GOAL_CONTRIBUTION,
    );
    expect(result[0].count).toBe(5);
  });
});
