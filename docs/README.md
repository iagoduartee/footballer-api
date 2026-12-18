# Footballer+ — development documentation

Product scope, entities, and permissions are in `arquitetura-mvp.md` (Portuguese). Feature behavior is specified in `specs/`. How to implement it is in `architecture.md`. Tables and persistence rules are in `database.md`. Specs stay inside the MVP document and do not add entities, permissions, or competition formats that it does not allow.

Each spec uses the same shape: objective, rules, and acceptance criteria. Where an older write-up covered the same feature, only this file remains.

## Specs

| File | Subject |
|---|---|
| `specs/league-tournaments.md` | League format, fixtures, standings |
| `specs/tournament-lifecycle.md` | Status transitions, start, finish, cancel |
| `specs/tournament-awards.md` | Top scorer, top assist, best player |
| `specs/public-tournament-hub.md` | Read-only tournament page |
| `specs/match-events.md` | Match timeline and the check against the sheet |
| `specs/player-achievements.md` | Per-match badges and what reaches the global feed |
| `specs/post-match-experience.md` | Modal after a finished match |
| `specs/activity-feed.md` | Global activity feed |
| `specs/player-profile-feed.md` | Feed tab on the player profile |
| `specs/global-search.md` | Search across players, coaches, teams, tournaments |
| `specs/entity-navigation.md` | Links between those entities |
| `specs/coach-profile.md` | Public coach page |
| `specs/coach-match-evaluations.md` | Coach list of pending and submitted match evaluations |
| `specs/team-branding.md` | Team colors |
| `specs/shareable-cards.md` | Cards the player can export |
| `specs/admin-panel.md` | Platform admin area |
| `specs/mobile-and-localization.md` | Small screens and Portuguese copy |
| `specs/health-check.md` | Public liveness route for operators and monitors |

These files live in the API repository, under `docs/`.

Backend changes stay in `footballer-api`. Frontend changes stay in `footballer-ui`. Do not edit `footballer-ui-lovable`.
