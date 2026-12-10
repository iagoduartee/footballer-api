# SPEC — Public tournament page

## 1. Objective

Offer a read-only page for a tournament, for anyone with the link, including someone who is not playing in it. The organizer's screen stays the management tool. This page does not approve a team, start the tournament, or submit a match sheet.

## 2. What the page reads

- tournament data: name, city, state, dates, status, format;
- approved registrations only;
- rounds and matches, split into played (`FINISHED`) and not played (`CREATED`);
- the calculated standings, as in `league-tournaments.md`;
- the awards, when the status is `FINISHED`.

A pending or rejected registration does not appear.

## 3. States

An `UPCOMING` tournament still opens. Standings and results are empty states, not errors.

A `CANCELED` tournament shows the status and does not present the table as if the competition were live.

A `FINISHED` tournament shows the champion and the awards.

## 4. Interface

Copy is in Portuguese. The page works first at phone width. The standings table scrolls horizontally instead of squeezing the columns until a number wraps.

A team name, a player in the scoring charts, and a match are links to that entity's page, as in `entity-navigation.md`.

## 5. Acceptance criteria

- [x] Anyone with the link can open the hub without being the organizer.
- [x] A visitor does not see an action to edit a score, approve a team, or start the tournament.
- [x] Only a team with an approved registration is on the list and on the table.
- [x] `UPCOMING` shows an empty state, not a broken table.
- [x] `FINISHED` shows the champion and the awards.
- [x] Standings use the same rules as the league spec.
- [x] The table stays readable on a phone.
