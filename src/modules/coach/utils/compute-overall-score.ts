export function computeOverallScore(
  tacticalScore: number,
  physicalScore: number,
  technicalScore: number,
  teamplayScore: number,
): number {
  const average =
    (tacticalScore + physicalScore + technicalScore + teamplayScore) / 4;
  return Math.round(average * 10) / 10;
}
