export type ParsedFeedCursor = {
  occurredAt: Date;
  id: string;
};

export function parseFeedCursor(cursor: string | undefined): ParsedFeedCursor | null {
  if (!cursor) {
    return null;
  }
  const separatorIndex = cursor.lastIndexOf('|');
  if (separatorIndex <= 0 || separatorIndex >= cursor.length - 1) {
    return null;
  }
  const occurredAtValue = cursor.slice(0, separatorIndex);
  const id = cursor.slice(separatorIndex + 1);
  const occurredAt = new Date(occurredAtValue);
  if (Number.isNaN(occurredAt.getTime()) || id.length === 0) {
    return null;
  }
  return { occurredAt, id };
}

export function buildFeedCursor(item: { occurredAt: Date; id: string }): string {
  return `${item.occurredAt.toISOString()}|${item.id}`;
}
