# SPEC — Team visual identity

## 1. Objective

Let each team have its own visual identity inside Footballer+. The saved colors are used wherever the team is shown, and they are the base for the shareable cards.

## 2. Permissions

- The coach, or whoever is authorized for that team, can set the identity.
- Other users can see it and cannot change it.
- Authorization is checked on the backend, not only by hiding controls.

## 3. Color setup

On **My Team**, add a button that opens the visual identity settings.

The modal contains:

- primary color;
- secondary color;
- accent color;
- a preview.

The interface already has a mock with these three fields. This delivery turns that mock into a working configuration.

## 4. Preview

The modal shows a closer preview of the team's main banner, using the selected colors.

The preview updates as the colors change, before save.

The coach should understand how the identity will look without leaving the modal.

## 5. Persistence

Colors are stored on the team.

Requirements:

- save the three colors;
- load the current colors when the modal opens;
- allow updates;
- validate the values;
- keep a default for teams that have not configured an identity yet.

Store them in one consistent format, preferably validated hex values.

## 6. Where the identity is applied

Use the saved colors when rendering the team.

Minimum:

- the main banner on My Team;
- the main banner on the related team profile, when that screen exists;
- team lists.

In lists, replace the current green initials:

- initials background: primary color;
- initials letters: accent color.

The secondary color is used on supporting elements, without hurting readability.

## 7. Fallback and contrast

- Teams with no colors keep the Footballer+ default theme.
- Text and background need enough contrast.
- Invalid values, or colors that break rendering, are rejected.
- A team's identity does not restyle the rest of the application.

## 8. Acceptance criteria

- [x] An authorized coach can open the visual identity modal.
- [x] Primary, secondary, and accent can be selected.
- [x] The preview updates as the colors change.
- [x] Colors can be saved and are persisted.
- [x] Reopening the modal loads the saved colors.
- [x] My Team uses the configured identity.
- [x] Lists use the primary color behind the initials and the accent color on the letters.
- [x] Teams with no configuration still render with the default colors.
- [x] Users without permission cannot change the team's identity.
- [x] The colors stay readable on desktop and on mobile.
