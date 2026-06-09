import { MatchEventType } from '../enums/match-event-type.enum';
import { FinalizeMatchEventDto } from '../dto/finalize-match-event.dto';

export type EventStatTotals = {
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
};

const EMPTY_TOTALS: EventStatTotals = {
  goals: 0,
  assists: 0,
  yellowCards: 0,
  redCards: 0,
};

export function computeEventStatTotals(
  events: readonly FinalizeMatchEventDto[],
): Map<string, EventStatTotals> {
  const totalsByPlayerId = new Map<string, EventStatTotals>();
  for (const event of events) {
    const playerTotals = getOrCreateTotals(totalsByPlayerId, event.playerId);
    if (event.type === MatchEventType.GOAL) {
      playerTotals.goals += 1;
      if (event.relatedPlayerId) {
        const assistTotals = getOrCreateTotals(
          totalsByPlayerId,
          event.relatedPlayerId,
        );
        assistTotals.assists += 1;
      }
      continue;
    }
    if (event.type === MatchEventType.YELLOW_CARD) {
      playerTotals.yellowCards += 1;
      continue;
    }
    if (event.type === MatchEventType.RED_CARD) {
      playerTotals.redCards += 1;
    }
  }
  return totalsByPlayerId;
}

function getOrCreateTotals(
  totalsByPlayerId: Map<string, EventStatTotals>,
  playerId: string,
): EventStatTotals {
  const existing = totalsByPlayerId.get(playerId);
  if (existing) {
    return existing;
  }
  const created = { ...EMPTY_TOTALS };
  totalsByPlayerId.set(playerId, created);
  return created;
}
