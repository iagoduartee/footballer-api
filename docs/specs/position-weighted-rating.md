# SPEC — Match rating weighted by position

## 1. Objective

Compute the player's match rating (`system_rating`) from the weight matrix in section 9 of `arquitetura-mvp.md`, so that the same action is worth more when it is rare for that position. A goal by the goalkeeper is worth more than a goal by the pivot. Not conceding goals rewards the players who work far from the opponent's goal.

Today there is one formula for every position (`6.0 + goals × 0.7 + assists × 0.5 + MVP 1.0 − yellow × 0.3 − red × 1.5`) and the "no goals conceded" bonus does not exist. This spec replaces it.

The rating is produced once, at match finalization, from the sheet. The coach's evaluation does not enter this calculation. Nobody but the sheet changes it.

## 2. The matrix

Positions: goalkeeper, fixo, ala, pivot. `ALA_ESQUERDA` and `ALA_DIREITA` share the **Ala** column.

| Action | Goleiro | Fixo | Ala | Pivô |
|---|---:|---:|---:|---:|
| Base rating | 6.0 | 6.0 | 6.0 | 6.0 |
| Goal (each) | +2.5 | +1.5 | +1.0 | +0.8 |
| Assist (each) | +1.2 | +1.0 | +0.8 | +0.7 |
| No goals conceded | +1.5 | +1.0 | +0.4 | 0.0 |
| Match highlight (MVP) | +1.0 | +1.0 | +1.0 | +1.0 |
| Yellow card (each) | −0.4 | −0.3 | −0.3 | −0.3 |
| Red card (each) | −1.5 | −1.5 | −1.5 | −1.5 |

These numbers are the initial scale. They live in one place in code (section 6) so recalibrating is a one-file change. They are not stored in the database in this version.

## 3. Rules

**Who gets a rating.** Only a player with `did_play = true`. Otherwise `system_rating` is `null` and the "no goals conceded" bonus does not apply. A player who did not play never earns the bonus because the team kept a clean sheet.

**Formula.**

```
rating = clamp(base + goals × goalWeight + assists × assistWeight
             + (noGoalsConceded ? cleanSheetWeight : 0)
             + (isMvp ? mvpWeight : 0)
             − yellowCards × yellowPenalty − redCards × redPenalty,
             0.0, 10.0)
```

**No goals conceded.** True for every player who played when the opponent's score is `0`, regardless of position. The weight is what changes per position (pivot is `0.0`). This is the same criterion `CLEAN_SHEET` already uses in `player-achievements.md`: it looks at the match score, not at who was on the court. The MVP does not record minutes played, so a finer rule is not possible in this version.

The opponent's score is `match.team_b_score` when the player's team is team A, and `match.team_a_score` when it is team B. If the score is `null`, the bonus does not apply. A finalized match always has both scores, so `null` is a defensive case.

**Bounds.** The sum is limited to `0.0`–`10.0` after all terms. Without a ceiling a goalkeeper with 1 goal, 1 assist, a clean sheet, and MVP reaches 12.2, which breaks the 8.0 and 9.0 thresholds of the achievements. Section 9 of `arquitetura-mvp.md` must state this limit.

**Precision.** Every weight is a multiple of 0.1, so the rating always has one decimal. Compute in integer tenths (`60`, `25`, `−4`…) and divide by 10 only at the end. Do not sum decimal floats: errors such as `0.1 + 0.2 = 0.30000000000000004` would leak into the stored `numeric` value. No rounding step is needed, and none should be added.

**Position resolution.** The rating uses the position the player has when the match is finalized.

1. Read `player_profiles.position`. The column holds free text (`"Pivo"`, `"Ala Esquerda"`), not the enum value, although `arquitetura-mvp.md` and `database.md` say it should. This spec does not migrate the column (section 8).
2. Resolve it to a `PlayerPosition` with a tolerant function: trim, lower case, remove accents, and treat spaces, `_` and `-` as the same separator. `"Pivo"`, `"Pivô"`, `"PIVO"`, `"ala esquerda"` and `"ALA_ESQUERDA"` all resolve.
3. Map `ALA_ESQUERDA` and `ALA_DIREITA` to the Ala column.
4. If the value is `null`, empty, or not recognized, use the **Ala column** and do not fail the finalization. The Ala column is the intermediate profile. A sheet must never be blocked by a bad profile.

**Position snapshot.** The `PlayerPosition` actually used is stored in `match_player_stats.position` when the row is created. It stays `null` when the fallback was used. The snapshot is for audit: the rating of a past match can be explained even after the player changes position. Nothing reads the snapshot to recompute.

**A rating is calculated once.** It is computed when the `match_player_stats` row is created. Resending the same sheet for a finalized match does not recalculate `system_rating` or `position` on rows that already exist. The input is already guaranteed equal by the replay check (`matchesFinalizeMatchPayload`). Recalculating would silently change a stored rating without touching the career totals, which only increment when a row is born (section 8 of `arquitetura-mvp.md`, step 4).

**Historical matches.** Matches finalized before this change keep their rating from the old formula. There is no backfill. Their `position` snapshot is `null`. Career averages therefore mix two scales until older matches stop weighing on the average. This is accepted for this version. A later migration can recalculate them without touching the contract.

## 4. Where the rating is consumed

No consumer changes its code. Each one reads `system_rating` and now receives the new value:

- `player_stats` (`rating_sum`, `best_rating`, average): incremented with the new rating on new rows.
- Achievements (`ELITE_PERFORMANCE` ≥ 9.0, `STRONG_PERFORMANCE` 8.0–8.99, `CLEAN_SHEET` ≥ 8.0, `CLEAN_MATCH` ≥ 7.0, `ABOVE_AVERAGE`): evaluated over the new rating, in the same transaction.
- Global feed, post-match summary, match page, coach evaluation screen, shareable cards.

Consequence to keep in mind: the pivot has no clean-sheet bonus and the smallest goal weight, so reaching 9.0 is harder for the pivot than for other positions. That is intended by the matrix.

`player-achievements.md` section 2 repeats the old formula. It must be rewritten to point here.

## 5. Examples (used as test cases)

"Conceded" is the opponent's score.

| # | Position | Sheet | Conceded | Rating |
|---|---|---|---:|---:|
| 1 | Pivô | played, nothing else | 2 | 6.0 |
| 2 | Pivô | 2 goals, 1 assist | 1 | 8.3 |
| 3 | Pivô | 1 red card | 0 | 4.5 |
| 4 | Goleiro | MVP | 0 | 8.5 |
| 5 | Goleiro | 1 yellow card | 3 | 5.6 |
| 6 | Goleiro | 1 goal, 1 assist, MVP | 0 | 10.0 (12.2, limited) |
| 7 | Fixo | 1 yellow card | 0 | 6.7 |
| 8 | Ala esquerda | 1 goal, 1 assist, 1 yellow card | 2 | 7.5 |
| 9 | Ala direita | same sheet as 8 | 2 | 7.5 |
| 10 | Ala esquerda | played, nothing else | 0 | 6.4 |
| 11 | Pivô | 3 goals | 0 | 8.4 |
| 12 | no position | 1 goal | 0 | 7.4 (Ala column, snapshot `null`) |
| 13 | unrecognized text (`"Meia"`) | 1 goal | 0 | 7.4 (Ala column, snapshot `null`) |
| 14 | Goleiro | did not play | 0 | `null` |

## 6. Implementation notes

Business logic stays in the use case. The matrix and the formula are pure and have no database access.

- New `src/modules/match-player-stats/constants/position-rating-weights.ts`: the matrix, typed, as `const`, keyed by a `RatingPosition` (`GOLEIRO`, `FIXO`, `ALA`, `PIVO`). Weights in tenths.
- New `src/modules/match-player-stats/utils/resolve-rating-position.ts`: `PlayerPosition | null` → `RatingPosition`, with the Ala fallback.
- New `src/modules/player/utils/resolve-player-position.ts`: tolerant text → `PlayerPosition | null`. `fromPlayerPositionLabel` is exact-match and is not enough; keep it for the discovery filters.
- New `src/modules/match-player-stats/utils/resolve-goals-conceded.ts`: match + team id → number or `null`.
- Changed `src/modules/match-player-stats/utils/compute-system-rating.ts`: new params `position` and `goalsConceded`, old constants removed, integer-tenths arithmetic, clamp.
- Changed `src/modules/match-player-stats/entities/match-player-stat.entity.ts` and a new migration `AddPositionToMatchPlayerStats`: column `position` (text, null). No default, no backfill.
- Changed `src/modules/match-player-stats/use-cases/create-match-player-stats-for-finished-match.usecase.ts`: pass position and conceded goals when a row is created. `applyInputToStat` stops recomputing the rating for existing rows.
- Check that `TeamMembershipRepository.findAllByTeamId` loads `player.position`. The use case reads `membership.player.id` today, so the relation is loaded; the column must be too.

## 7. Out of scope

- Changing who produces the rating, the weights of the coach evaluation, or the achievements catalog.
- Storing the matrix in the database or exposing it through an API.
- Showing the breakdown ("why 8.3") in the UI.
- Football (non-futsal) matrices. `arquitetura-mvp.md` section 13 reserves another matrix for that.

## 8. Deferred

- Migrate `player_profiles.position` to enum values and validate the DTO with `@IsEnum` (`arquitetura-mvp.md` section 5 and `database.md` ask for this). The tolerant resolver makes the rating independent of it.
- Recalculate historical ratings and career totals (`rating_sum`, `best_rating`).
- Minutes played, which would allow a per-player "no goals conceded" rule.
- Recalibrating the numbers once there is enough history.

## 9. Acceptance criteria

- [ ] The rating of each row in section 5 matches the table.
- [ ] A player who did not play has a `null` rating and no clean-sheet bonus.
- [ ] `ALA_ESQUERDA` and `ALA_DIREITA` produce the same rating for the same sheet.
- [ ] Clean-sheet bonus uses the opponent's score, for both team A and team B players.
- [ ] A `null`, empty, or unrecognized position finalizes the match with the Ala column and `position = null` in the snapshot.
- [ ] A recognized position is stored in `match_player_stats.position` as the `PlayerPosition` value.
- [ ] The rating never goes below 0.0 or above 10.0.
- [ ] The stored rating has exactly one decimal and no floating-point residue (for example `7.5`, never `7.500000000000001`).
- [ ] Resending the same sheet does not change `system_rating` or `position` on existing rows.
- [ ] `player_stats` and the achievements of a new match use the new rating.
- [ ] Matches finalized before the deploy keep their stored rating.
- [ ] `player-achievements.md` section 2 and `arquitetura-mvp.md` section 9 (bounds, clean-sheet definition, fallback) are updated.
- [ ] The migration runs without a default or backfill and can be reverted.
