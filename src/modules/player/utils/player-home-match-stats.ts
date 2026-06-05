import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { PlayerHomeMatchResult } from '../enums/player-home-match-result.enum';

export type PlayerMatchContext = {
  opponent: { id: string; name: string };
  isHome: boolean;
  playerTeamScore: number;
  opponentScore: number;
  result: PlayerHomeMatchResult;
};

export function resolvePlayerMatchContext(stat: MatchPlayerStat): PlayerMatchContext {
  const isHome = stat.team.id === stat.match.teamA.id;
  const playerTeamScore = isHome
    ? stat.match.teamAScore!
    : stat.match.teamBScore!;
  const opponentScore = isHome ? stat.match.teamBScore! : stat.match.teamAScore!;
  const opponent = isHome ? stat.match.teamB : stat.match.teamA;

  let result: PlayerHomeMatchResult;
  if (playerTeamScore > opponentScore) {
    result = PlayerHomeMatchResult.WIN;
  } else if (playerTeamScore < opponentScore) {
    result = PlayerHomeMatchResult.LOSS;
  } else {
    result = PlayerHomeMatchResult.DRAW;
  }

  return {
    opponent: { id: opponent.id, name: opponent.name },
    isHome,
    playerTeamScore,
    opponentScore,
    result,
  };
}

export function aggregateStatsLast5(stats: MatchPlayerStat[]): {
  goals: number;
  assists: number;
  matchCount: number;
  averageSystemRating: number | null;
} {
  const lastFive = stats.slice(0, 5);
  return {
    goals: lastFive.reduce((total, stat) => total + stat.goals, 0),
    assists: lastFive.reduce((total, stat) => total + stat.assists, 0),
    matchCount: lastFive.length,
    averageSystemRating: computeAverageSystemRating(lastFive),
  };
}

export function emptyStatsLast5Matches(): {
  goals: number;
  assists: number;
  matchCount: number;
  averageSystemRating: number | null;
} {
  return { goals: 0, assists: 0, matchCount: 0, averageSystemRating: null };
}

function computeAverageSystemRating(stats: MatchPlayerStat[]): number | null {
  const ratings = stats
    .map((stat) => resolveNumericRating(stat.systemRating))
    .filter((rating): rating is number => rating != null);
  if (ratings.length === 0) {
    return null;
  }
  const average =
    ratings.reduce((total, rating) => total + rating, 0) / ratings.length;
  return Math.round(average * 10) / 10;
}

function resolveNumericRating(value: number | string | null): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  const numericValue = typeof value === 'number' ? value : parseFloat(value);
  if (Number.isNaN(numericValue)) {
    return null;
  }
  return numericValue;
}
