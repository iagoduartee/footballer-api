# SPEC — Shareable cards

## 1. Objective

Let players generate visual cards from their sports data and share them, especially on Instagram.

The media generator already has a visual prototype. The finished experience is organized around three main cards. The look can follow Footballer+'s dark sports language, but it must not copy the pre-match card layout.

## 2. MVP cards

### 2.1 Career stats card

A summary of the player's accumulated numbers.

Expected content:

- name and identification;
- matches played;
- goals;
- assists;
- average rating;
- other general figures that already exist and are relevant.

The numbers are the player's consolidated stats, not a single match.

### 2.2 Last match card

Reuse the post-match data and the player's latest match, which the system already has.

Show a visual summary of that performance, with whatever is available and relevant:

- opponent and result;
- individual performance;
- goals and assists;
- match rating;
- MVP or other highlights, when they apply.

Do not duplicate calculation rules that already belong to the match flow. The card reads existing data.

### 2.3 Player-for-a-team card

Show the player's numbers as a member of one specific team.

The card uses that team's visual identity:

- primary color;
- secondary color;
- accent color.

The numbers are scoped to the selected team. They are not mixed with other teams or other tournaments.

The exact link between a stat and a team follows the participation model the system already uses. If the player has played for several teams, the card must say which team it represents.

## 3. Team branding

The player-for-a-team card depends on team colors (`team-branding.md`).

- Apply the colors stored on the team.
- Use the default colors when the team has none.
- Keep contrast and readability.
- Custom colors must not make the numbers hard to read.

## 4. Generation flow

The media screen presents the three models clearly.

1. The player opens the cards area.
2. They see the available models.
3. They pick one of the three.
4. The system loads the matching data.
5. They see a preview.
6. They can export the image.
7. They can share or download the file.

The current screen with six models is only a visual starting point. This delivery is the three cards defined here.

## 5. Formats and export

Cards must be fit for social networks.

- Prefer vertical formats compatible with Stories.
- Offer a Feed format when the model supports it.
- Export at a resolution that stays sharp.
- Allow a PNG download.
- Share uses what the browser or device provides. If direct share is not available, offer the download.

## 6. Visual direction

- Keep Footballer+'s identity.
- Cards should look like sports graphics, with a clear hierarchy and the numbers in front.
- Avoid extra effects, borders, and decoration.
- The three models should be visually distinct.
- The team card reflects the club's identity.
- Do not copy the pre-match card design.

## 7. Acceptance criteria

- [x] There are three main models: career stats, last match, and player for a team.
- [x] The career card matches the player's accumulated numbers.
- [x] The last-match card uses data already stored.
- [x] The team card shows stats in the context of the chosen team.
- [x] The team card uses the colors from team branding.
- [x] Teams without an identity have a visual fallback.
- [x] The player sees a preview before export.
- [x] The PNG can be downloaded at a usable resolution.
- [x] Share works when the device supports it.
- [x] The interface does not show fake or demo numbers in production.
- [x] The cards stay readable at social-network sizes.
