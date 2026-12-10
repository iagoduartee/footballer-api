# SPEC — Tournament lifecycle

## 1. Objective

Define which state a tournament can be in, and which actions the organizer can take in each state. League fixture generation and the standings table are in `league-tournaments.md`. This spec covers status transitions, cancellation, and what can no longer be edited after a match is finalized.

## 2. Status

The stored field is `tournament_status`, with four values:

- `UPCOMING` — created, still taking entries. A match sheet is not accepted.
- `IN_PROGRESS` — started. Matches exist and can be scheduled and finalized.
- `FINISHED` — closed. The champion is stored. Nothing else is recorded.
- `CANCELED` — canceled. Matches that had no result yet are canceled with it.

Earlier drafts of this spec used `DRAFT` and `ONGOING`. Those names were not migrated. New code uses the four values above.

Match status is a different enum: `CREATED`, `FINISHED`, `CANCELLED`. The spelling is not the same (`CANCELED` on the tournament, `CANCELLED` on the match). Do not unify them.

## 3. Start

The start request is valid only from `UPCOMING`, and only for the organizer who owns the tournament.

For a league, the same action generates the rounds and fixtures described in `league-tournaments.md` and sets `started_at`. Starting again must not duplicate a round or a match. The unique pair (`tournament_id`, `round_number`) blocks the second insert.

## 4. Finish

The finish request is valid only from `IN_PROGRESS`.

- It stores `finished_at`.
- It stores `champion_team_id`. In a league, that is first place on the table. The organizer does not choose.
- It stores one `team_titles` row. The pair (`team_id`, `tournament_id`) is unique, so finishing again does not create a second title.
- It writes top scorer, top assist, and best player, as in `tournament-awards.md`.

The interface shows the final table before confirmation.

## 5. Match sheet and cancellation

A match sheet is accepted only while the tournament is `IN_PROGRESS`. Otherwise the API returns a validation error.

Canceling the tournament moves matches that are still `CREATED` to `CANCELLED`. A match that is already `FINISHED` is not reopened. Reopening it would have to undo career stats, achievements, and feed items, and this version does not do that.

## 6. Acceptance criteria

- [x] A tournament is born `UPCOMING`.
- [x] Only the owning organizer can start and finish it.
- [x] Starting a league generates the fixtures once.
- [x] A match sheet is rejected outside `IN_PROGRESS`.
- [x] Finishing stores the champion and one title, and a second call does not duplicate them.
- [x] Canceling does not change a match that is already finished.
- [x] The interface does not offer the names `DRAFT` and `ONGOING`.
