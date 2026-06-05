export function computeAverageRating(
  ratingSum: number,
  ratingCount: number,
): number | null {
  if (ratingCount <= 0) {
    return null;
  }
  const rawAverage = ratingSum / ratingCount;
  return Math.round(rawAverage * 10) / 10;
}
