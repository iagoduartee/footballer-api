# SPEC — League tournaments

## 1. Objective

Turn the tournament module into a complete competitive feature for the MVP. The organizer must be able to create a tournament, receive entries, start the competition, and follow a standings table that updates as results come in.

The MVP format is the **league (round-robin)**. Knockout may stay visible in the interface, but it is not available in this delivery.

## 2. Overall flow

1. The organizer creates a tournament.
2. They fill in the general data and select the league format.
3. The tournament stays in the registration period.
4. Teams request entry and wait for the organizer to approve them.
5. When ready, the organizer starts the tournament.
6. The API generates the round-robin fixtures.
7. The organizer sets the date, time, and venue of each match.
8. After each match, the result is recorded and the standings are recalculated.
9. When the tournament closes, the system picks the champion from the final table.

## 3. Format and options

- The tournament must persist a type/format.
- The format supported in the MVP is league.
- Knockout may appear disabled in the interface, without allowing selection.
- Single round-robin is what generation uses now.
- Home-and-away may be shown as unavailable in the MVP. The model must not block adding it later.
- Home-and-away was considered important, but this delivery implements one leg only.

## 4. Fixture generation

When the tournament starts:

- consider only teams with an approved registration;
- generate a round-robin, once;
- do not generate a match of a team against itself;
- make sure each pair of teams meets once in the single round-robin;
- block a second generation if start is triggered again;
- create the matches without date and venue, so the organizer schedules them afterwards.

For `N` teams, the expected number of matches in a single round-robin is `N × (N - 1) / 2`.

Generation runs on the backend. The interface only requests the start and shows the result.

## 5. Scheduling and management

After the start, the organizer fills in the date, time, and venue of each match.

The interface must make these states obvious:

- matches waiting for a schedule;
- scheduled matches;
- finished matches.

The organizer can view and schedule pending matches. Finished matches cannot be edited in this version.

## 6. Standings and points

Standings are calculated on demand from the finished matches of that tournament. Do not keep a stored points table as a second source of truth.

The table must show at least:

- position;
- team;
- matches played;
- wins;
- draws;
- losses;
- goals for;
- goals against;
- goal difference;
- points.

Points:

- win: 3;
- draw: 1;
- loss: 0.

### Sort order

Apply this order:

1. Most points.
2. Best goal difference.
3. Most goals scored.
4. Fewest cards.
5. If teams are still tied, use a stable documented rule, or surface the tie, once the product defines it.

The tie-break after cards still needs confirmation before it is treated as a final requirement.

## 7. Data per team and tournament

The solution must represent each team's record inside one tournament. The count uses matches linked to that tournament.

Do not mix stats from different tournaments. Cards and any other tie-break figures count only inside that competition.

Implementation should consider whether a team-to-tournament association is needed for participation and contextual data. Even if standings are calculated on demand, that relation may be required to know which teams are actually in the competition.

## 8. Closing the tournament

The current flow lets the organizer type the winner when closing. For a league, that changes:

- the champion is the team that finishes first in the calculated table;
- the organizer does not pick the champion by hand;
- the system shows the final table before the close is confirmed;
- the tournament's top scorer and top assist provider are visible to the organizer during closing;
- individual awards consider only matches from that tournament.

A tie for first place follows the same tie-break used by the table.

## 9. MVP limits

- League, single round-robin only.
- Knockout is out of scope for this delivery.
- Home-and-away is not in the implemented logic.
- Finished matches cannot be edited.
- Standings are calculated on demand.
- The organizer schedules date, time, and venue after the fixtures exist.

## 10. Acceptance criteria

- [x] A tournament can be created in league format.
- [x] Teams can request entry and the organizer can approve or reject them.
- [x] The tournament cannot start without valid participation conditions.
- [x] Starting generates every single-leg fixture.
- [x] Starting again does not duplicate matches.
- [x] The organizer can schedule each generated fixture.
- [x] Finished matches cannot be edited.
- [x] Finished results update the calculated standings.
- [x] Points, wins, draws, losses, goals for, goals against, and goal difference are correct.
- [x] Ordering follows the defined criteria.
- [x] The public tournament page shows the standings.
- [x] The champion is chosen automatically when a league closes.
- [x] Top scorer and top assist are visible to the organizer in the closing flow.
- [x] The interface makes it clear that knockout and home-and-away are not available yet.
