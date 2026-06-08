import { PlayerAchievementType } from '../enums/player-achievement-type.enum';
import {
  isGlobalFeedAchievementType,
  isGlobalFeedAchievementTypeValue,
} from './player-achievement-feed-config';

describe('player-achievement-feed-config', () => {
  it('allows only global feed achievement types', () => {
    expect(
      isGlobalFeedAchievementType(PlayerAchievementType.ELITE_PERFORMANCE),
    ).toBe(true);
    expect(isGlobalFeedAchievementType(PlayerAchievementType.HAT_TRICK)).toBe(
      true,
    );
    expect(isGlobalFeedAchievementType(PlayerAchievementType.PLAYMAKER)).toBe(
      true,
    );
    expect(isGlobalFeedAchievementType(PlayerAchievementType.CLEAN_SHEET)).toBe(
      true,
    );
    expect(
      isGlobalFeedAchievementType(PlayerAchievementType.STRONG_PERFORMANCE),
    ).toBe(false);
    expect(
      isGlobalFeedAchievementType(PlayerAchievementType.GOAL_CONTRIBUTION),
    ).toBe(false);
    expect(isGlobalFeedAchievementType(PlayerAchievementType.MATCH_WINNER)).toBe(
      false,
    );
  });

  it('validates raw achievement type values', () => {
    expect(isGlobalFeedAchievementTypeValue('ELITE_PERFORMANCE')).toBe(true);
    expect(isGlobalFeedAchievementTypeValue('HAT_TRICK')).toBe(true);
    expect(isGlobalFeedAchievementTypeValue('GOAL_CONTRIBUTION')).toBe(false);
  });
});
