import { FinalizeMatchEventDto } from '../dto/finalize-match-event.dto';
import { MatchEvent } from '../entities/match-event.entity';

export function matchesFinalizeMatchEventsPayload(
  existingEvents: readonly MatchEvent[],
  inputEvents: readonly FinalizeMatchEventDto[],
): boolean {
  if (existingEvents.length !== inputEvents.length) {
    return false;
  }
  const normalizedExisting = existingEvents.map(normalizePersistedEvent).sort(compareNormalizedEvents);
  const normalizedInput = inputEvents.map(normalizeInputEvent).sort(compareNormalizedEvents);
  return normalizedExisting.every((event, index) =>
    areNormalizedEventsEqual(event, normalizedInput[index]),
  );
}

type NormalizedMatchEvent = {
  type: string;
  teamId: string;
  playerId: string;
  minute: number;
  relatedPlayerId: string | null;
};

function normalizePersistedEvent(event: MatchEvent): NormalizedMatchEvent {
  return {
    type: event.type,
    teamId: event.team.id,
    playerId: event.player.id,
    minute: event.minute,
    relatedPlayerId: event.relatedPlayer?.id ?? null,
  };
}

function normalizeInputEvent(event: FinalizeMatchEventDto): NormalizedMatchEvent {
  return {
    type: event.type,
    teamId: event.teamId,
    playerId: event.playerId,
    minute: event.minute,
    relatedPlayerId: event.relatedPlayerId ?? null,
  };
}

function compareNormalizedEvents(
  left: NormalizedMatchEvent,
  right: NormalizedMatchEvent,
): number {
  if (left.minute !== right.minute) {
    return left.minute - right.minute;
  }
  if (left.type !== right.type) {
    return left.type.localeCompare(right.type);
  }
  if (left.playerId !== right.playerId) {
    return left.playerId.localeCompare(right.playerId);
  }
  if (left.teamId !== right.teamId) {
    return left.teamId.localeCompare(right.teamId);
  }
  return (left.relatedPlayerId ?? '').localeCompare(right.relatedPlayerId ?? '');
}

function areNormalizedEventsEqual(
  left: NormalizedMatchEvent,
  right: NormalizedMatchEvent,
): boolean {
  return (
    left.type === right.type &&
    left.teamId === right.teamId &&
    left.playerId === right.playerId &&
    left.minute === right.minute &&
    left.relatedPlayerId === right.relatedPlayerId
  );
}
