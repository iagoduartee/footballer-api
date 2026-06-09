export type ParsedMatchHistoryCursor = {
  matchDate: Date;
  id: string;
};

export function parseMatchHistoryCursor(
  cursor: string | undefined,
): ParsedMatchHistoryCursor | null {
  if (!cursor) {
    return null;
  }
  const separatorIndex = cursor.lastIndexOf('|');
  if (separatorIndex <= 0 || separatorIndex >= cursor.length - 1) {
    return null;
  }
  const matchDateValue = cursor.slice(0, separatorIndex);
  const id = cursor.slice(separatorIndex + 1);
  const matchDate = new Date(matchDateValue);
  if (Number.isNaN(matchDate.getTime()) || id.length === 0) {
    return null;
  }
  return { matchDate, id };
}

export function buildMatchHistoryCursor(item: {
  matchDate: Date | null;
  id: string;
}): string {
  const matchDate = item.matchDate ?? new Date(0);
  return `${matchDate.toISOString()}|${item.id}`;
}
