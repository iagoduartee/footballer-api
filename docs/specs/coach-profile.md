# SPEC — Coach profile

## 1. Objective

Give the coach a public page, separate from the account, and keep team management on the logged-in area. A coach is not an extra field on `users`.

## 2. Model

Registering with the coach role creates `coach_profiles`, with a unique `user_id`. Deleting the user deletes the profile. The team points `coach_id` at that profile, not at the user id. Linking the team by the account id stores the wrong relation.

One account has at most one coach profile. In this version, the same person does not hold both a player profile and a coach profile. Those are two accounts.

`is_available_for_offers` starts as true. Discovery can filter on it. That flag does not send an offer. An offer is still a team invitation to a player.

## 3. Public page

Route `/coaches/:id`. It shows the name, the city, the about text, the license level when it is set, whether the coach is open to offers, and the current team. The team name links to the team page. There is no photo column. The avatar is the initials.

With no team, the page says so. It does not render an empty club block.

## 4. Logged-in area

The person signed in as that coach uses My Team for the roster, invites, visual identity, and club edits. Those actions are not repeated on the public page. Another user sees the profile and does not see the edit buttons. The API rejects the change even if a button shows up by mistake.

## 5. Acceptance criteria

- [x] There is a public coach page, distinct from the player page.
- [x] The team references `coach_profiles.id`.
- [x] A visitor cannot change the coach or the team.
- [x] A coach with no club does not see a blank team with management actions.
- [x] Being open to offers does not send an invitation by itself.
- [x] The page works on desktop and on a phone.
