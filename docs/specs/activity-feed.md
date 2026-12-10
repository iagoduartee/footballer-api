# SPEC — Activity feed and discovery

## 1. Objective

Show the relevant sports events on the Footballer+ network, so players and teams stay connected outside the match itself.

The feed prefers relevant sports events. It is not a log of every operation in the system.

## 2. Content categories

Categories discussed for the feed:

- match results;
- MVPs;
- performance highlights;
- relevant achievements;
- tournament events.

Examples:

- a team won a match;
- a player was MVP;
- a player unlocked a hat-trick;
- a player hit a relevant mark;
- a tournament finished, or something important happened in it.

## 3. Filters

Filters by category, plus an overview:

- All;
- Results;
- MVPs;
- Highlights;
- Tournaments.

## 4. What each item shows

When it applies, each item shows:

- event category;
- a short description;
- a date or a relative time;
- the related player, team, or tournament;
- the score and the match context;
- a link to the profile;
- a link to the match or the tournament.

## 5. Curation

The feed is curated by relevance:

- match results;
- MVPs;
- hat-tricks and other large numbers;
- rare achievements;
- tournament awards.

Smaller achievements can stay on the player's profile and stay off the global feed.

## 6. Experience

- Show events in chronological order, after curation.
- Filtering must not drop the user out of the page context.
- Handle loading, empty, and error.
- Use pagination or incremental loading for long lists.
- Keep the layout clean and responsive.

## 7. Acceptance criteria

- [x] The feed shows relevant sports events.
- [x] Category filters work.
- [x] Items carry enough context to understand what happened.
- [x] Links to profiles, matches, and tournaments work.
- [x] Minor events do not crowd the global feed.
- [x] Empty, loading, and error states are handled.
- [x] The feed works on desktop and on mobile.
