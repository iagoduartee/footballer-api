/** Normalizes `position` query input to a string array for validation. */
export function normalizePositionQuery(value: unknown): string[] | undefined {
  if (value == null) {
    return undefined;
  }
  if (Array.isArray(value)) {
    const items = value
      .flatMap((item) => splitPositionTokens(item))
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
    return items.length > 0 ? items : undefined;
  }
  if (typeof value === 'string') {
    const items = splitPositionTokens(value)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
    return items.length > 0 ? items : undefined;
  }
  return undefined;
}

function splitPositionTokens(raw: unknown): string[] {
  if (typeof raw !== 'string') {
    return [];
  }
  return raw.split(',');
}
