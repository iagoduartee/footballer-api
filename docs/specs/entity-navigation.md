# SPEC — Navigation between entities

## 1. Objective

A name on a card, in a table, or in the feed is a link to that entity's page, not plain text. A reader can go from a tournament to a match, from the match to both teams and to a player, and from the player back to the match that produced the number.

## 2. Routes

- player: `/players/:id`
- coach: `/coaches/:id`
- team: `/teams/:id`
- tournament: `/tournaments/:id`
- match: `/matches/:id`

The interface is a single-page app. A shared link only opens if the host returns `index.html` for paths that are not files. Without that, refreshing `/players/:id` returns 404 even though the route exists in React.

## 3. What becomes a link

- feed: the match, player, team, and tournament named on the item;
- hub: a team on the standings, a player on the scoring charts, a match on the list;
- player profile: a match in the history and the current club;
- coach profile: the current team;
- My Team: each player on the roster.

A screen that is not on this list does not gain a new destination just because linking it would be reasonable.

## 4. What a link does not change

Opening the page does not grant the action. The public hub stays read-only. Finalizing a match, editing a team, and opening the admin panel still check the role on the backend. A user with `is_banned` does not get a session.

## 5. Acceptance criteria

- [x] A player, team, coach, match, or tournament name on the screens listed above opens the matching route.
- [x] Refreshing a deep link on the published host does not 404.
- [x] A visitor on the hub does not gain a match-sheet button by following a link.
- [x] A banned user cannot sign in.
