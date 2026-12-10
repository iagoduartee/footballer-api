# SPEC — Global search

## 1. Objective

Let users find the important Footballer+ entities quickly, from one global search.

Search should help discovery and navigation across players, coaches, teams, and tournaments.

## 2. Searchable entities

- players;
- coaches;
- teams;
- tournaments.

## 3. Contextual behavior

Results reflect the kind of entity that was searched.

Example: searching for a team may show:

- the team itself;
- related players;
- the related coach.

Search should make it easier to move between connected entities, without turning every query into an unfiltered dump of every related row.

## 4. Interface

- A global search field available from the main navigation.
- A visual hint of each result's type.
- A name and enough secondary information to tell similar results apart.
- An action that opens the entity's profile or page.
- Loading, empty, and error states.

## 5. Acceptance criteria

- [x] Players can be searched.
- [x] Coaches can be searched.
- [x] Teams can be searched.
- [x] Tournaments can be searched.
- [x] Results state the entity type clearly.
- [x] Choosing a result opens the right page.
- [x] A team search shows related entities when they exist.
- [x] An empty result is handled.
- [x] Search is usable on desktop and on mobile.
