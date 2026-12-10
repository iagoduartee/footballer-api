# SPEC — Player profile feed

## 1. Objective

Add a dedicated area on the player's public profile for the sports events that involve them.

The profile should not be only a page of stats and badges. It should also show the player's recent path on the platform.

## 2. Profile navigation

Add tabs on the profile:

- **Overview**
- **Feed**

Overview keeps the current profile content.

Feed lists activity related to that player.

## 3. Feed content

Show relevant events the system already records, for example:

- a finished match the player took part in;
- an MVP performance;
- notable goals and assists;
- hat-tricks;
- unlocked achievements;
- individual tournament awards.

Do not turn every operational change into a post. The feed prefers sports events that matter to someone visiting the profile.

## 4. Data and links

Each item shows, when it applies:

- event type;
- description;
- date;
- related tournament or match;
- a link to the match;
- a link to the related profile or entity, when that helps.

Events come from records the platform already has. Do not create a second source of truth for the sports data.

## 5. Interface states

- Show events from newest to oldest.
- Show an empty state when the player has no activity yet.
- Handle loading and errors.
- Plan for pagination or incremental loading when the history is long.

## 6. Acceptance criteria

- [x] The profile has Overview and Feed tabs.
- [x] Overview still works.
- [x] Feed lists events related to the player.
- [x] Events are ordered from newest to oldest.
- [x] Items show a date and context when those exist.
- [x] Links to matches and related entities work.
- [x] The empty state is handled.
- [x] The experience works on desktop and on mobile.
- [x] The same sports occurrence is not posted twice.
