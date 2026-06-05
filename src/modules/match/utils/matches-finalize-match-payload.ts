import { MatchPlayerStat } from '../../match-player-stats/entities/match-player-stat.entity';
import { FinalizeMatchAsOrganizerDto } from '../dto/finalize-match-as-organizer.dto';
import { Match } from '../entities/match.entity';

/**
 * Returns whether the finalize request matches data already persisted for the match.
 */
export function matchesFinalizeMatchPayload(
  match: Match,
  existingStats: MatchPlayerStat[],
  input: FinalizeMatchAsOrganizerDto,
): boolean {
  if (!matchesFinalizeMatchScores(match, input)) {
    return false;
  }
  const statsByPlayerId = new Map(
    existingStats.map((stat) => [stat.player.id, stat]),
  );
  return input.playerStats.every((inputStat) => {
    const persistedStat = statsByPlayerId.get(inputStat.playerId);
    if (!persistedStat) {
      return true;
    }
    return matchesFinalizeMatchPlayerStat(persistedStat, inputStat);
  });
}

function matchesFinalizeMatchScores(
  match: Match,
  input: FinalizeMatchAsOrganizerDto,
): boolean {
  return (
    match.teamAScore === input.teamAScore && match.teamBScore === input.teamBScore
  );
}

function matchesFinalizeMatchPlayerStat(
  persistedStat: MatchPlayerStat,
  inputStat: FinalizeMatchAsOrganizerDto['playerStats'][number],
): boolean {
  return (
    persistedStat.didPlay === inputStat.didPlay &&
    persistedStat.goals === inputStat.goals &&
    persistedStat.assists === inputStat.assists &&
    persistedStat.yellowCards === inputStat.yellowCards &&
    persistedStat.redCards === inputStat.redCards &&
    persistedStat.isMvp === inputStat.isMvp
  );
}
