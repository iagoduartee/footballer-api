import { Match } from '../../match/entities/match.entity';
import { PlayerHomeMatchResult } from '../../player/enums/player-home-match-result.enum';

export type CoachMatchContext = {
  coachTeam: { id: string; name: string };
  opponent: { id: string; name: string };
  coachTeamScore: number;
  opponentScore: number;
  result: PlayerHomeMatchResult;
};

export function resolveCoachMatchContext(
  match: Match,
  coachProfileId: string,
): CoachMatchContext {
  const isTeamA = match.teamA.coach.id === coachProfileId;
  const coachTeam = isTeamA ? match.teamA : match.teamB;
  const opponent = isTeamA ? match.teamB : match.teamA;
  const coachTeamScore = isTeamA ? match.teamAScore! : match.teamBScore!;
  const opponentScore = isTeamA ? match.teamBScore! : match.teamAScore!;
  let result: PlayerHomeMatchResult;
  if (coachTeamScore > opponentScore) {
    result = PlayerHomeMatchResult.WIN;
  } else if (coachTeamScore < opponentScore) {
    result = PlayerHomeMatchResult.LOSS;
  } else {
    result = PlayerHomeMatchResult.DRAW;
  }
  return {
    coachTeam: { id: coachTeam.id, name: coachTeam.name },
    opponent: { id: opponent.id, name: opponent.name },
    coachTeamScore,
    opponentScore,
    result,
  };
}
