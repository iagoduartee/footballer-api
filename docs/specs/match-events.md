# SPEC — Match events

## 1. Objective

On top of the sheet totals (goals, assists, cards, MVP), store the sequence of what happened: who did it, in which minute, and who provided the assist.

The totals stay on `match_player_stats`, and those are what update the career row and the rating. `match_events` explains the totals. The two must agree before finalization is accepted.

## 2. Types

Each row is one action:

- `GOAL`
- `YELLOW_CARD`
- `RED_CARD`

An assist is not a type. The goal points at the assister in `related_player_id`. Without that link, the assist on the sheet has nowhere to come from, and finalization rejects the body.

MVP stays a field on the player's stat line. It does not become an event.

`minute` is required. The player on the event must belong to one of the two teams in the match.

## 3. Check against the sheet

Before the transaction opens:

- the sum of each team's goals in the events equals the score and equals the sum of `goals` on that team's stat lines;
- yellow and red events match the sums on the stat lines;
- there is at most one MVP;
- every player cited on an event belongs to the match.

If something diverges, the API stores neither the score, nor the events, nor the stats.

## 4. What finalization writes, and in which order

All of this is one transaction:

1. The match becomes `FINISHED`, with the score. If there is no date, the API fills the current time.
2. One stat line for every player who has a membership on either team. Anyone missing from the sheet gets `did_play = false` and zeros.
3. Achievements and the post-match experience.
4. The career totals update only when the stat line was just created. On a replay, the career is not added again.
5. Feed items, with a `source_key` so they are not duplicated.
6. Pending coach evaluations and the events.

Resending the same body for a match that is already `FINISHED` does not duplicate anything. A different body returns a conflict and leaves what was already stored.

Deleting the match deletes its events through cascade.

## 5. Interface

The organizer records the event (type, minute, player, and, for a goal, the assister) and sees the timeline. The sheet totals can stay editable, as long as the check in section 3 passes. A finished match is not opened for editing again in this version.

## 6. Acceptance criteria

- [x] A goal with an assist stores the assister in `related_player_id`.
- [x] A sheet whose totals do not match the events is rejected.
- [x] There is at most one MVP.
- [x] A player from outside the two teams cannot be on an event.
- [x] Resending the same sheet does not duplicate events or career stats.
- [x] A different sheet, on a match that is already finished, returns a conflict.
