import { PlayerHomeMatchResult } from '../enums/player-home-match-result.enum';
import {
  aggregateStatsLast5,
  emptyStatsLast5Matches,
  resolvePlayerMatchContext,
} from './player-home-match-stats';

describe('player-home-match-stats', () => {
  describe('resolvePlayerMatchContext', () => {
    it('returns win when player team is home and scores more', () => {
      const context = resolvePlayerMatchContext(
        createStat({
          playerTeamId: 'team-a',
          teamAId: 'team-a',
          teamBId: 'team-b',
          teamAScore: 2,
          teamBScore: 1,
        }),
      );

      expect(context.isHome).toBe(true);
      expect(context.opponent).toEqual({ id: 'team-b', name: 'Team B' });
      expect(context.playerTeamScore).toBe(2);
      expect(context.opponentScore).toBe(1);
      expect(context.result).toBe(PlayerHomeMatchResult.WIN);
    });

    it('returns loss when player team is away and scores less', () => {
      const context = resolvePlayerMatchContext(
        createStat({
          playerTeamId: 'team-b',
          teamAId: 'team-a',
          teamBId: 'team-b',
          teamAScore: 3,
          teamBScore: 0,
        }),
      );

      expect(context.isHome).toBe(false);
      expect(context.opponent).toEqual({ id: 'team-a', name: 'Team A' });
      expect(context.result).toBe(PlayerHomeMatchResult.LOSS);
    });

    it('returns draw when scores are equal', () => {
      const context = resolvePlayerMatchContext(
        createStat({
          playerTeamId: 'team-a',
          teamAId: 'team-a',
          teamBId: 'team-b',
          teamAScore: 1,
          teamBScore: 1,
        }),
      );

      expect(context.result).toBe(PlayerHomeMatchResult.DRAW);
    });
  });

  describe('aggregateStatsLast5', () => {
    it('sums goals and assists from the first five stats only', () => {
      const stats = Array.from({ length: 7 }, (_, index) =>
        createStat({
          playerTeamId: 'team-a',
          teamAId: 'team-a',
          teamBId: 'team-b',
          teamAScore: 1,
          teamBScore: 0,
          goals: index + 1,
          assists: 1,
        }),
      );

      expect(aggregateStatsLast5(stats)).toEqual({
        goals: 15,
        assists: 5,
        matchCount: 5,
        averageSystemRating: null,
      });
    });

    it('computes average system rating from the first five stats ignoring null ratings', () => {
      const stats = [
        createStat({
          playerTeamId: 'team-a',
          teamAId: 'team-a',
          teamBId: 'team-b',
          teamAScore: 1,
          teamBScore: 0,
          systemRating: 7.2,
        }),
        createStat({
          playerTeamId: 'team-a',
          teamAId: 'team-a',
          teamBId: 'team-b',
          teamAScore: 1,
          teamBScore: 0,
          systemRating: 6.0,
        }),
        createStat({
          playerTeamId: 'team-a',
          teamAId: 'team-a',
          teamBId: 'team-b',
          teamAScore: 1,
          teamBScore: 0,
          systemRating: 8.1,
        }),
        createStat({
          playerTeamId: 'team-a',
          teamAId: 'team-a',
          teamBId: 'team-b',
          teamAScore: 1,
          teamBScore: 0,
          systemRating: null,
        }),
        createStat({
          playerTeamId: 'team-a',
          teamAId: 'team-a',
          teamBId: 'team-b',
          teamAScore: 1,
          teamBScore: 0,
          systemRating: 6.5,
        }),
      ];

      expect(aggregateStatsLast5(stats).averageSystemRating).toBe(7.0);
    });

    it('computes average when system ratings are numeric strings from the database', () => {
      const stats = [
        createStat({
          playerTeamId: 'team-a',
          teamAId: 'team-a',
          teamBId: 'team-b',
          teamAScore: 1,
          teamBScore: 0,
          systemRating: '7.2' as unknown as number,
        }),
        createStat({
          playerTeamId: 'team-a',
          teamAId: 'team-a',
          teamBId: 'team-b',
          teamAScore: 1,
          teamBScore: 0,
          systemRating: '6.8' as unknown as number,
        }),
      ];

      expect(aggregateStatsLast5(stats).averageSystemRating).toBe(7.0);
    });

    it('returns zeros when there are no stats', () => {
      expect(emptyStatsLast5Matches()).toEqual({
        goals: 0,
        assists: 0,
        matchCount: 0,
        averageSystemRating: null,
      });
      expect(aggregateStatsLast5([])).toEqual({
        goals: 0,
        assists: 0,
        matchCount: 0,
        averageSystemRating: null,
      });
    });
  });
});

function createStat(overrides: {
  playerTeamId: string;
  teamAId: string;
  teamBId: string;
  teamAScore: number;
  teamBScore: number;
  goals?: number;
  assists?: number;
  systemRating?: number | null;
}): {
  team: { id: string };
  goals: number;
  assists: number;
  systemRating: number | null;
  match: {
    teamA: { id: string; name: string };
    teamB: { id: string; name: string };
    teamAScore: number;
    teamBScore: number;
  };
} {
  return {
    team: { id: overrides.playerTeamId },
    goals: overrides.goals ?? 0,
    assists: overrides.assists ?? 0,
    systemRating: overrides.systemRating ?? null,
    match: {
      teamA: { id: overrides.teamAId, name: 'Team A' },
      teamB: { id: overrides.teamBId, name: 'Team B' },
      teamAScore: overrides.teamAScore,
      teamBScore: overrides.teamBScore,
    },
  };
}
