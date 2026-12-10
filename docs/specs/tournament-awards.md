# SPEC — Closing awards

## 1. Objective

When a tournament finishes, record the champion club and three individual awards: top scorer, top assist, and best player. The numbers come from matches in that tournament. Do not mix them with the player's career in other competitions.

## 2. What is not an award

The champion club is not a row in the awards table. It lives on `champion_team_id` and on `team_titles`. In a league, the modal shows first place on the table and does not ask the organizer to pick the team.

## 3. Top scorer and top assist

Calculated at closing, from `match_player_stats`:

- only `FINISHED` matches in that tournament;
- only rows with `did_play = true`;
- a goal total, or an assist total, greater than zero.

The query asks for one row. A tie on the number is broken by the player's name, A to Z. The organizer does not type these two awards. The modal shows who was chosen.

## 4. Best player

`BEST_PLAYER` is the organizer's choice, among players who played at least one match in the tournament. The modal may suggest the highest average, but the stored row is the player they confirmed.

## 5. Persistence and feed

Table `tournament_awards`, unique on (`tournament_id`, `type`). Types: `TOP_SCORER`, `TOP_ASSIST`, `BEST_PLAYER`.

Each award also inserts a feed item (`TOURNAMENT_TOP_SCORER`, `TOURNAMENT_TOP_ASSIST`, `TOURNAMENT_BEST_PLAYER`) whose `source_key` includes the tournament and the type. Finishing again must not duplicate the award or the card.

The public hub shows the awards section only after the tournament is `FINISHED`.

## 6. Acceptance criteria

- [x] Top scorer and top assist count only finished matches from that tournament.
- [x] A tie on goals or assists is broken by name, alphabetically.
- [x] The organizer confirms the best player. They do not confirm the league champion.
- [x] There are not two rows of the same type in the same tournament.
- [x] The feed does not gain a second card if closing is repeated.
- [x] The hub lists the awards after closing, and not before.
