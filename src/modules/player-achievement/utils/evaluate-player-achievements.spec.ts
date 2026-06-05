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

  it('awards GOAL_CONTRIBUTION with goals plus assists as value', () => {
    const input = createInput({ stat: { goals: 1, assists: 1 } });
    const result = evaluatePlayerAchievements(input);
    const achievement = result.find(
      (item) => item.type === PlayerAchievementType.GOAL_CONTRIBUTION,
    );
    expect(achievement).toEqual({
      type: PlayerAchievementType.GOAL_CONTRIBUTION,
      value: 2,
    });
  });

  it('awards MATCH_TOP_SCORER when goals is at least 2', () => {
    const input = createInput({ stat: { goals: 2, assists: 0 } });
    const result = evaluatePlayerAchievements(input);
    const achievement = result.find(
      (item) => item.type === PlayerAchievementType.MATCH_TOP_SCORER,
    );
    expect(achievement).toEqual({
      type: PlayerAchievementType.MATCH_TOP_SCORER,
      value: 2,
    });
  });

  it('awards both GOAL_CONTRIBUTION and MATCH_TOP_SCORER when goals is 2', () => {
    const input = createInput({ stat: { goals: 2, assists: 0 } });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.GOAL_CONTRIBUTION)).toBe(true);
    expect(hasType(result, PlayerAchievementType.MATCH_TOP_SCORER)).toBe(true);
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

  it('does not award ABOVE_AVERAGE when systemRating equals preMatchAverageRating', () => {
    const input = createInput({
      stat: { systemRating: 7 },
      preMatchAverageRating: 7,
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

  it('does not award MATCH_WINNER on draw', () => {
    const input = createInput({
      matchContext: { playerTeamScore: 2, opponentScore: 2 },
    });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.MATCH_WINNER)).toBe(false);
  });

  it('does not award MATCH_WINNER on loss', () => {
    const input = createInput({
      matchContext: { playerTeamScore: 1, opponentScore: 2 },
    });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.MATCH_WINNER)).toBe(false);
  });

  it('awards STAR_PERFORMANCE when rating is at least 8.5 and goal contribution at least 1', () => {
    const input = createInput({
      stat: { systemRating: 8.5, goals: 1, assists: 0 },
    });
    const result = evaluatePlayerAchievements(input);
    expect(hasType(result, PlayerAchievementType.STAR_PERFORMANCE)).toBe(true);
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
    expect(hasType(result, PlayerAchievementType.CLEAN_MATCH)).toBe(false);
    expect(hasType(result, PlayerAchievementType.ABOVE_AVERAGE)).toBe(false);
    expect(hasType(result, PlayerAchievementType.STAR_PERFORMANCE)).toBe(false);
    expect(hasType(result, PlayerAchievementType.GOAL_CONTRIBUTION)).toBe(true);
    expect(hasType(result, PlayerAchievementType.MATCH_TOP_SCORER)).toBe(true);
    expect(hasType(result, PlayerAchievementType.PLAYMAKER)).toBe(true);
  });
});
