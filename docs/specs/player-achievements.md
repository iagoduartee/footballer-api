# SPEC — Player achievements and what reaches the feed

## 1. Objective

When a match is finalized, record the achievements from that performance and decide which ones show on the profile and which ones become a post on the global feed.

An achievement is a row in `player_achievements`. The profile reads those rows. The feed does not re-evaluate the match: it publishes at most one achievement per player per match, chosen from the ones that are public.

A player who did not play (`did_play = false`) gets no achievement, even if the sheet is all zeros.

## 2. Rating used by the rules

The rating is `system_rating`, computed at finalization. It is not the score the coach gives later.

```
6.0 + goals × 0.7 + assists × 0.5 + (1.0 if MVP) − yellow cards × 0.3 − red cards × 1.5
```

The result is rounded to one decimal. Without `did_play`, the rating is null and every rule that needs a rating fails.

## 3. Catalog

| Type | When | Profile | Global feed |
|---|---|---|---|
| `MATCH_MVP` | marked as MVP | yes | no. The feed uses the `MVP_EARNED` card |
| `HAT_TRICK` | 3 or more goals | yes | yes |
| `PLAYMAKER` | 2 or more assists | yes | yes |
| `ELITE_PERFORMANCE` | rating ≥ 9.0 | yes | yes |
| `CLEAN_SHEET` | the opponent scored 0 and rating ≥ 8.0 | yes | yes |
| `STRONG_PERFORMANCE` | rating from 8.0 up to, but not including, 9.0 | yes | no |
| `MATCH_GOALS` | 1 or 2 goals | yes | no |
| `GOAL_CONTRIBUTION` | exactly 1 assist | yes | no |
| `CLEAN_MATCH` | no cards and rating ≥ 7.0 | yes | no |
| `ABOVE_AVERAGE` | rating higher than the previous average | yes | no |
| `MATCH_WINNER` | the player's team won | yes | no |

`ABOVE_AVERAGE` is not awarded on the first match, because there is no previous average yet.

`CLEAN_SHEET` looks at the opponent's score, not at whether the player is a goalkeeper. A defender who played in a 1–0 also gets it, if the rating clears 8.0.

## 4. What does not stack in the same match

The evaluator picks one of the pair, never both:

- a rating ≥ 9 stores elite performance and does not store strong performance;
- 3 or more goals store a hat-trick and do not store "goals in the match";
- 2 or more assists store playmaker and do not store "gave the assist".

The others can coexist. A hat-trick and an MVP in the same match produce both rows on the profile.

On the global feed, among hat-trick, playmaker, elite performance, and clean sheet, only the highest priority is published, in that order. The profile still lists all of them.

## 5. Repeating finalization

Before insert, the system reads what already exists for that match and skips any player + type pair that is already stored. Resending the same sheet does not duplicate a badge or a card. The feed `source_key` includes the match, the player, and the type.

Types that were considered and dropped: `MATCH_TOP_SCORER`, `STAR_PERFORMANCE`, `DEFENSIVE_WALL`. Tournament top scorer is a closing award, not a per-match badge.

## 6. Acceptance criteria

- [x] A player who did not play receives no achievement.
- [x] The rating in the rules is the system rating, not the coach's score.
- [x] A hat-trick does not coexist with the 1-or-2-goals badge.
- [x] The global feed publishes at most one achievement per player for that match.
- [x] MVP appears as its own card, not as a duplicated achievement on the feed.
- [x] Resending the sheet does not create a second row.
