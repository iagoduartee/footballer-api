import { TournamentAwardType } from '../enums/tournament-award-type.enum';

export function buildTournamentAwardStatValues(input: {
  topScorerValue: number | null;
  topAssistValue: number | null;
}): Record<TournamentAwardType, number | null> {
  return {
    [TournamentAwardType.BEST_PLAYER]: null,
    [TournamentAwardType.TOP_SCORER]: input.topScorerValue,
    [TournamentAwardType.TOP_ASSIST]: input.topAssistValue,
  };
}
