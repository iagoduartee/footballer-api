# SPEC — Post-match experience

## 1. Objective

After the organizer finalizes a match, the player sees a summary of that performance the next time they open the app: score, rating, goals, assists, achievements, and how the average moved. The summary uses data that is already stored. It does not compute a new rating.

## 2. When it appears

Finalization creates one `post_match_experiences` row per player who has a stat line in that match, including players who were on the roster and did not play. The row stores the average from before the match (`previous_average_rating`) and stays without `seen_at`.

On the next visit, the client loads the most recent unseen experience and opens a modal. The modal stays in front of the profile until the player dismisses it. Dismissing writes `seen_at`. Without that, the same modal opens again.

One match is shown at a time. Older ones wait. There is no push notification and no live update.

If `did_play` is false and the rating is null, the modal does not treat that as a performance. It does not show an invented rating.

## 3. What each block shows

- Result and score: from the match.
- Rating, goals, assists, and MVP: from `match_player_stats`.
- Achievements: from `player_achievements` for that match.
- Average before and after: `previous_average_rating` and the current average on `player_stats`.

## 4. Share

The share button draws the card on a canvas in the browser. It does not call an image service and it does not upload a file. The card content is this match, not a demo number.

## 5. Acceptance criteria

- [x] There is at most one experience per player and match.
- [x] The previous average is the one from before finalization, not the already updated one.
- [x] Dismissing writes `seen_at` and that match's modal does not come back.
- [x] Without dismissing, the modal returns on the next visit.
- [x] A player who did not play does not see a fake rating.
- [x] The shared card is built from stored data.
