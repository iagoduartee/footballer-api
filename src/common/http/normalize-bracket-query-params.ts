export type BracketQueryParamMapping = readonly [sourceKey: string, targetKey: string];

/** Merges bracket-style query keys (e.g. `position[]`) into canonical keys. */
export function normalizeBracketQueryParams(
  query: Record<string, unknown>,
  mappings: readonly BracketQueryParamMapping[],
): void {
  for (const [sourceKey, targetKey] of mappings) {
    if (!(sourceKey in query)) {
      continue;
    }
    const sourceValue = query[sourceKey];
    query[targetKey] = mergeQueryValues(query[targetKey], sourceValue);
    delete query[sourceKey];
  }
}

function mergeQueryValues(
  existing: unknown,
  incoming: unknown,
): string | string[] {
  const existingValues = toValueList(existing);
  const incomingValues = toValueList(incoming);
  const merged = [...existingValues, ...incomingValues];
  if (merged.length === 1) {
    return merged[0];
  }
  return merged;
}

function toValueList(value: unknown): string[] {
  if (value == null) {
    return [];
  }
  if (Array.isArray(value)) {
    return value.map((item) => String(item));
  }
  return [String(value)];
}
