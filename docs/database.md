# Database

PostgreSQL, accessed by the API through TypeORM. The schema source in code is the entities under `footballer-api/src/modules/**/entities`. The schema applied to the database is the migrations under `footballer-api/src/migrations`. `synchronize` is off: an entity change without a new migration never reaches the database.

Every primary key is a UUID, except `player_stats`, whose key is `player_id` itself.

## Rules for any change

- Change the entity and generate the migration. Review the SQL. Do not edit a migration already applied in a shared environment; add another one.
- TypeScript enum labels must be identical to the Postgres enum type. Several enums say so in the file comment.
- Postgres `numeric` comes back as a string from the driver. Rating columns use `numericColumnTransformer`. A new rating column uses the same transformer. Do not do math on the raw string.
- Do not write a finished-match effect outside the `FinalizeMatchAsOrganizerUseCase` transaction. Resending the same payload is idempotent. A different payload on a match that is already `FINISHED` is a conflict.
- `password` on `users` is a credential. It does not appear on a public DTO, a log, or the feed.
- `is_banned = true` removes the user from normal platform operation. Do not ignore that column on login or on admin listings.
- Player position is text with the `PlayerPosition` values: `GOLEIRO`, `FIXO`, `ALA_ESQUERDA`, `ALA_DIREITA`, `PIVO`. The UI translates those to labels (`Goleiro`, `Fixo`, `Ala Dir.`). Do not store the translated label in the column.
- A Brazilian state is `varchar(2)` (UF). Team colors are `varchar(7)` (`#RRGGBB`), nullable.
- Timestamps are `timestamp` with no time zone declared on the column. Treat the value as what the API already stores today. Do not mix `date` and `timestamp` on the same column.
- Deleting a player or coach user cascades to the profile (`onDelete: 'CASCADE'` on `player_profiles` and `coach_profiles`). `player_stats` also cascades with the profile. Do not assume a cascade where the entity does not declare one.

## Roles and statuses

`users.default_role` accepts, by check constraint: `PLAYER`, `COACH`, `COMPETITION_ORGANIZER`, `PLATFORM_ADMIN`, or `NULL`.

| Postgres enum | Values |
|---|---|
| `tournament_status` | `UPCOMING`, `IN_PROGRESS`, `FINISHED`, `CANCELED` |
| `tournament_type` | `LEAGUE`, `KNOCKOUT` |
| `league_format` | `SINGLE_LEG`, `DOUBLE_LEG` |
| `match_status` | `CREATED`, `FINISHED`, `CANCELLED` |
| `registration_status` | `PENDING`, `APPROVED`, `REJECTED` |
| `invitation_status` | `PENDING`, `ACCEPTED`, `REJECTED` |
| `tournament_awards.type` | `BEST_PLAYER`, `TOP_SCORER`, `TOP_ASSIST` |

`CANCELED` (tournament) and `CANCELLED` (match) coexist. Do not unify the spelling.

Tournament lifecycle: `UPCOMING` → `IN_PROGRESS` → `FINISHED`, or `CANCELED`. `started_at` and `finished_at` record the transition. `champion_team_id` only makes sense once the tournament is finished. League rounds and fixtures are generated when the tournament starts.

A match is born `CREATED`. Finalizing fills the score and moves it to `FINISHED`. A cancelled match is not finalized.

## Tables

### `users`

The account. `email` is unique. `username` is unique when it is not null (partial index `IDX_users_username`). `birthdate` is required. `password` never leaves the API. `city`, `state`, and `about` are the public profile. `is_banned` defaults to `false`.

A user has at most one `player_profiles` row and at most one `coach_profiles` row, both linked by `user_id`.

### `player_profiles`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `user_id` | uuid | FK `users`, unique, cascade |
| `position` | text, null | a `PlayerPosition` value |
| `foot` | text, null | dominant foot |
| `height` | integer, null | centimeters |
| `is_available_for_offers` | boolean | default `true` |

The profile id is not the user id. Invitations, roster, stats, and events point at `player_profiles.id`.

### `coach_profiles`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `user_id` | uuid | FK `users`, unique, cascade |
| `license_level` | text, null | |
| `is_available_for_offers` | boolean | default `true` |

The team points at this id in `teams.coach_id`, not at `users.id`.

### `competition_organizers`

The organizer is its own row and owns tournaments. `name` is text. `owner_user_id` is a required FK to `users`. The organizer account still lives on `users` with the `COMPETITION_ORGANIZER` role.

### `teams`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `name` | text | |
| `city`, `state`, `about` | text / varchar(2) / text | `about` is the club description |
| `primary_color`, `secondary_color`, `accent_color` | varchar(7), null | visual identity; null until the coach sets it |
| `owner_user_id` | uuid | FK `users`, required |
| `coach_id` | uuid | FK `coach_profiles`, required |

There is no logo column. Cards and posters use the colors and the initials. Updating a color is the branding `PATCH`, not a generic update of the whole entity.

### `team_memberships`

The roster. `team_id` and `player_id` are both required. `joined_at` and `left_at` are nullable. A player with `left_at` set has left. The active roster is the rows with no `left_at`. Do not delete the row to "remove" someone when the stay at the club matters; set `left_at`.

### `team_invitations`

A team invite to a player. `status` is `invitation_status`. `created_at` and `responded_at` are nullable. `message` is optional. Accepting the invite creates (or reactivates) `team_memberships` in the same transaction as the invitation repository. Do not mark `ACCEPTED` without the roster link.

### `team_registrations`

A team's entry in a tournament. `status` is `registration_status` and the column may be null. Only an `APPROVED` registration enters the table, the fixtures, and the scoring charts.

### `team_titles`

A champion title. Unique on (`team_id`, `tournament_id`). Created when the tournament finishes. Do not insert the same pair twice.

### `tournaments`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `name`, `description` | text | description is required |
| `city` | text | |
| `state` | varchar(2) | UF |
| `start_date`, `end_date` | timestamp | |
| `organizer_id` | uuid | FK `competition_organizers` |
| `status` | `tournament_status` | default `UPCOMING` |
| `type` | `tournament_type` | default `LEAGUE` |
| `league_format` | `league_format` | default `SINGLE_LEG` |
| `champion_team_id` | uuid, null | FK `teams` |
| `started_at`, `finished_at` | timestamp, null | |
| `created_at`, `updated_at` | timestamp | |

`KNOCKOUT` exists on the enum. The implemented fixture engine is the league engine. Do not assume a knockout bracket exists just because the value does.

`DOUBLE_LEG` exists on the enum. `league-tournaments.md` generates a single round-robin only. Do not promise a home-and-away schedule in the UI.

### `tournament_rounds`

A round. `tournament_id`, `round_number`, `created_at`. Unique on (`tournament_id`, `round_number`). Created when fixtures are generated, as the league starts.

### `matches`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid | PK |
| `tournament_id` | uuid | FK, required |
| `team_a_id`, `team_b_id` | uuid | FK `teams`. A is the home side on the match sheet |
| `round_id` | uuid, null | FK `tournament_rounds` |
| `match_date` | timestamp, null | if empty at finalization, the API fills the current time |
| `location` | text, null | |
| `team_a_score`, `team_b_score` | integer, null | null until finalized |
| `status` | `match_status`, null | `CREATED` until the match sheet |

Score and status change inside the finalization transaction. Do not update only the score and leave stats for later.

### `match_player_stats`

One row per player who has a membership on either team in the match. Finalization creates the row even for a player who was not on the sheet (`did_play = false`).

| Column | Type | Default |
|---|---|---|
| `match_id`, `player_id`, `team_id` | uuid | required |
| `did_play` | boolean | `false` |
| `goals`, `assists`, `yellow_cards`, `red_cards` | integer | `0` |
| `is_mvp` | boolean | `false` |
| `system_rating` | numeric, null | rating computed at finalization |
| `created_at`, `updated_at` | timestamp | |

At most one `is_mvp = true` per match. The sum of `GOAL` events must match `goals` and the score. Cards follow the same rule. `did_play = false` does not increment `matches_played` on `player_stats`.

### `match_events`

A match action. `match_id` (cascade when the match is deleted), `team_id`, `player_id`, `type` varchar(20), `minute` integer, nullable `related_player_id`, `created_at`.

`type` uses `MatchEventType`: `GOAL`, `YELLOW_CARD`, `RED_CARD`. An assist is not its own event type: the goal carries the assister in `related_player_id`. Without that link, the assist is not counted.

### `match_evaluations`

The coach's evaluation header for one match. Unique on (`match_id`, `coach_profile_id`). `is_submitted` defaults to `false`. `submitted_at` stays null until submission. Finalization creates the pending evaluation. Submitting scores fills `player_evaluations` and sets `is_submitted`.

### `player_evaluations`

A coach's scores for one player in one match, in the context of one team. Nullable `numeric` columns: `technical_score`, `tactical_score`, `physical_score`, `teamplay_score`, `overall_score`. Until the session is submitted, the scores stay null. A "session" in the UI is this evaluation, not the number of matches played.

### `player_stats`

Career aggregate. The primary key is `player_id` (FK `player_profiles`, cascade). There is no separate `id`.

| Column | Notes |
|---|---|
| `total_goals`, `total_assists`, `matches_played` | integer, default 0. Only matches with `did_play` count |
| `rating_sum`, `rating_count` | base of the average. `rating_sum` is numeric |
| `average_rating`, `best_rating`, `scouting_score` | numeric, null when there is no rating yet |
| `last_updated_at` | updated at finalization |

The average shown on the profile and on discovery comes from here. Do not recompute it in the UI from a subset of matches when the official number is `average_rating`.

### `player_achievements`

An achievement generated at finalization. Unique on (`player_id`, `match_id`, `achievement_type`). `value` is a nullable integer (hat-trick goals, rating, and so on). `achievement_type` is varchar(50) with the `PlayerAchievementType` values:

`MATCH_MVP`, `ELITE_PERFORMANCE`, `STRONG_PERFORMANCE`, `HAT_TRICK`, `MATCH_GOALS`, `GOAL_CONTRIBUTION`, `PLAYMAKER`, `CLEAN_SHEET`, `CLEAN_MATCH`, `ABOVE_AVERAGE`, `MATCH_WINNER`.

`player-achievements.md` defines which achievement shows on the profile and which one becomes a feed post. Do not add a type without updating that spec, the enum, and a migration.

### `post_match_experiences`

One row per (`player_id`, `match_id`), unique index. `previous_average_rating` stores the average from before the match, for the progression screen. `seen_at` stays null until the player dismisses the modal. Without that, the modal opens again on top of the profile.

### `feed_items`

A feed event. `source_key` varchar(255) is unique: it is the idempotency key. Generate the same key for the same fact and a repeated insert does not duplicate the post.

| Column | Notes |
|---|---|
| `event_type` | varchar(50). See the list below |
| `priority` | varchar(10), default `MEDIUM`. `HIGH`, `MEDIUM`, `LOW` |
| `occurred_at` | when the fact happened, not when the row was inserted |
| `player_id`, `team_id`, `match_id` | all nullable. Fill the ones the event has |
| `payload` | jsonb. Display data (names, score, rating). Not the source of the stats |
| `created_at` | insert time |

`event_type`: `MATCH_RESULT`, `MVP_EARNED`, `ACHIEVEMENT_UNLOCKED`, `PLAYER_RATING_HIGHLIGHT`, `WINNING_STREAK`, `HIGH_PERFORMANCE_MATCH`, `TOURNAMENT_CHAMPION`, `TOURNAMENT_BEST_PLAYER`, `TOURNAMENT_TOP_SCORER`, `TOURNAMENT_TOP_ASSIST`.

The feed reads `feed_items`. Do not build the feed by scanning matches on the fly, or the spec's curation stops applying.

### `tournament_awards`

An individual award at closing. Unique on (`tournament_id`, `type`). `player_id` is required. Cascades if the tournament or the profile goes away. Types: `BEST_PLAYER` (organizer's choice), `TOP_SCORER` and `TOP_ASSIST` (computed). The champion team lives on `tournaments.champion_team_id` and on `team_titles`, not on this table.

## What is written with the match sheet

All of this runs in the same `FinalizeMatchAsOrganizerUseCase` transaction. The real order in code is:

1. `matches` becomes `FINISHED` with the score. If `match_date` was empty, the API fills it now.
2. `CreateMatchPlayerStatsForFinishedMatchUseCase` writes `match_player_stats` for every player with a membership on either team, not only for the players in the body. Anyone missing from the sheet gets `did_play = false` and zeros.
3. Still inside that use case, in parallel: `player_achievements` and `post_match_experiences`. The previous average used by the post-match experience is read before those inserts.
4. `player_stats` is incremented only when the `match_player_stats` row was just created. On an idempotent replay the rows already exist, so the career totals are not added again.
5. Match `feed_items`, with `source_key` so they are not duplicated.
6. In parallel, after the stats: pending `match_evaluations` and `match_events`.

Awards (`tournament_awards`), `champion_team_id`, and `team_titles` are created when the tournament finishes, not on the match sheet.

## What is not in the database

- A logo or photo file. Team identity is color. A person's avatar is their initials.
- Training sessions. The "sessions" column on the My Team evaluation screen, when it does not come from `match_evaluations`, is not a table.
- A queue or a message broker. Match-sheet processing is synchronous and transactional on purpose.
