/** Escapes `%`, `_`, and `!` for use in `LIKE` / `ILIKE` with `ESCAPE '!'` */
export function escapeLikePattern(value: string): string {
  return value
    .replace(/!/g, '!!')
    .replace(/%/g, '!%')
    .replace(/_/g, '!_');
}
