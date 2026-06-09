import { Match } from '../../match/entities/match.entity';

export function resolveMatchFeedOccurredAt(
  match: Match,
  referenceDate: Date = new Date(),
): Date {
  if (!match.matchDate) {
    return referenceDate;
  }

  const matchTime = match.matchDate.getTime();
  const referenceTime = referenceDate.getTime();
  if (Number.isNaN(matchTime)) {
    return referenceDate;
  }

  // Finished matches should not publish feed events in the future (e.g. scheduled date).
  if (matchTime > referenceTime) {
    return referenceDate;
  }

  return match.matchDate;
}
