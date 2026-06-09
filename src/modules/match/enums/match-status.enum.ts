/** Labels must match the Postgres `match_status` enum in your database. */
export enum MatchStatus {
  CREATED = 'CREATED',
  FINISHED = 'FINISHED',
  CANCELLED = 'CANCELLED',
}
