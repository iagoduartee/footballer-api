import { PlayerAchievementType } from '../enums/player-achievement-type.enum';
import {
  evaluatePlayerAchievements,
  EvaluatePlayerAchievementsInput,
} from './evaluate-player-achievements';

function createInput(
  overrides: Partial<EvaluatePlayerAchievementsInput> = {},
): EvaluatePlayerAchievementsInput {
  const baseStat: EvaluatePlayerAchievementsInput['stat'] = {
    didPlay: true,
    goals: 0,
    assists: 0,
    yellowCards: 0,
    redCards: 0,
    isMvp: false,
    systemRating: 7,
  };
  const baseMatchContext: EvaluatePlayerAchievementsInput['matchContext'] = {
    playerTeamScore: 2,
    opponentScore: 1,
  };
  return {
    stat: { ...baseStat, ...overrides.stat },
    preMatchAverageRating:
      overrides.preMatchAverageRating !== undefined
        ? overrides.preMatchAverageRating
        : 6.5,
    matchContext: { ...baseMatchContext, ...overrides.matchContext },
  };
}

function hasType(
  achievements: ReturnType<typeof evaluatePlayerAchievements>,
  type: PlayerAchievementType,
): boolean {
  return achievements.some((achievement) => achievement.type === type);
}

describe('evaluatePlayerAchievements', () => {
  it('returns empty when player did not play', () => {
    const input = createInput({ stat: { didPlay: false, systemRating: null } });
    expect(evaluatePlayerAchievements(input)).toEqual([]);
  });

  it('awards MATCH_MVP when isMvp is true', () => {
    const input = createInput({ stat: { isMvp: true } });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.MATCH_MVP)).toBe(true);
  });

  it('awards ELITE_PERFORMANCE when systemRating is at least 9', () => {
    const input = createInput({ stat: { systemRating: 9 } });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.ELITE_PERFORMANCE)).toBe(true);
  });

  it('does not award ELITE_PERFORMANCE when systemRating is below 9', () => {
    const input = createInput({ stat: { systemRating: 8.9 } });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.ELITE_PERFORMANCE)).toBe(false);
  });

  it('awards STRONG_PERFORMANCE when rating is between 8 and 8.9', () => {
    const input = createInput({ stat: { systemRating: 8.3 } });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.STRONG_PERFORMANCE)).toBe(true);
  });

  it('does not award STRONG_PERFORMANCE when elite performance is earned', () => {
    const input = createInput({ stat: { systemRating: 9.2 } });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.ELITE_PERFORMANCE)).toBe(true);
    expect(hasType(result, PlayerAchievementType.STRONG_PERFORMANCE)).toBe(false);
  });

  it('awards GOAL_CONTRIBUTION with one assist', () => {
    const input = createInput({ stat: { goals: 0, assists: 1 } });
    const result = evaluatePlayerAchievements(input);
    const achievement = result.find(
      (item) => item.type === PlayerAchievementType.GOAL_CONTRIBUTION,
    );
    expect(achievement).toEqual({
      type: PlayerAchievementType.GOAL_CONTRIBUTION,
      value: 1,
    });
  });

  it('does not award GOAL_CONTRIBUTION when playmaker is earned', () => {
    const input = createInput({ stat: { assists: 2 } });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.GOAL_CONTRIBUTION)).toBe(false);
    expect(hasType(result, PlayerAchievementType.PLAYMAKER)).toBe(true);
  });

  it('awards MATCH_GOALS when player scores 1 or 2 goals', () => {
    const oneGoal = evaluatePlayerAchievements(
      createInput({ stat: { goals: 1, assists: 0 } }),
    );
    const twoGoals = evaluatePlayerAchievements(
      createInput({ stat: { goals: 2, assists: 0 } }),
    );
    expect(oneGoal).toContainEqual({
      type: PlayerAchievementType.MATCH_GOALS,
      value: 1,
    });
    expect(twoGoals).toContainEqual({
      type: PlayerAchievementType.MATCH_GOALS,
      value: 2,
    });
  });

  it('awards HAT_TRICK when goals is at least 3 and suppresses MATCH_GOALS', () => {
    const input = createInput({ stat: { goals: 3, assists: 0 } });
    const result = evaluatePlayerAchievements(input);
    expect(result).toContainEqual({
      type: PlayerAchievementType.HAT_TRICK,
      value: 3,
    });
    expect(hasType(result, PlayerAchievementType.MATCH_GOALS)).toBe(false);
  });

  it('awards PLAYMAKER when assists is at least 2', () => {
    const input = createInput({ stat: { assists: 2 } });
    const result = evaluatePlayerAchievements(input);
    const achievement = result.find(
      (item) => item.type === PlayerAchievementType.PLAYMAKER,
    );
    expect(achievement).toEqual({
      type: PlayerAchievementType.PLAYMAKER,
      value: 2,
    });
  });

  it('awards CLEAN_SHEET when opponent scores 0 and rating is at least 8', () => {
    const input = createInput({
      stat: { systemRating: 8 },
      matchContext: { playerTeamScore: 2, opponentScore: 0 },
    });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.CLEAN_SHEET)).toBe(true);
  });

  it('awards CLEAN_MATCH with no cards and rating at least 7', () => {
    const input = createInput({
      stat: { yellowCards: 0, redCards: 0, systemRating: 7 },
    });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.CLEAN_MATCH)).toBe(true);
  });

  it('does not award CLEAN_MATCH when player has a yellow card', () => {
    const input = createInput({ stat: { yellowCards: 1, systemRating: 8 } });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.CLEAN_MATCH)).toBe(false);
  });

  it('awards ABOVE_AVERAGE when systemRating exceeds preMatchAverageRating', () => {
    const input = createInput({
      stat: { systemRating: 8 },
      preMatchAverageRating: 7.5,
    });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.ABOVE_AVERAGE)).toBe(true);
  });

  it('does not award ABOVE_AVERAGE when preMatchAverageRating is null', () => {
    const input = createInput({
      stat: { systemRating: 8 },
      preMatchAverageRating: null,
    });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.ABOVE_AVERAGE)).toBe(false);
  });

  it('awards MATCH_WINNER when team score is higher', () => {
    const input = createInput({
      matchContext: { playerTeamScore: 3, opponentScore: 1 },
    });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.MATCH_WINNER)).toBe(true);
  });

  it('does not award rating-based achievements when systemRating is null', () => {
    const input = createInput({
      stat: {
        systemRating: null,
        isMvp: false,
        goals: 2,
        assists: 2,
      },
      preMatchAverageRating: 5,
    });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.ELITE_PERFORMANCE)).toBe(false);
    expect(hasType(result, PlayerAchievementType.STRONG_PERFORMANCE)).toBe(false);
    expect(hasType(result, PlayerAchievementType.CLEAN_MATCH)).toBe(false);
    expect(hasType(result, PlayerAchievementType.ABOVE_AVERAGE)).toBe(false);
    expect(hasType(result, PlayerAchievementType.MATCH_GOALS)).toBe(true);
    expect(hasType(result, PlayerAchievementType.PLAYMAKER)).toBe(true);
  });
});
