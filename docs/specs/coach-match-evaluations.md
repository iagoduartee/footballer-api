# SPEC — Coach match evaluations

## 1. Objective

Give the coach one screen that lists every match evaluation assigned to them: the ones still pending and the ones already submitted. The form for a single match already exists at `/evaluations/:evaluationId`. This screen is the index. It does not change how a score is given, who may submit, or the fact that a submitted evaluation is read-only.

## 2. Model

Finalizing a match creates one `match_evaluations` row for the coach of each side. When the same coach profile is on both sides, there is one row. The row points at `coach_profiles.id`, not at the coach's current team. Leaving a club does not delete it. A coach with no current team still has the history.

`is_submitted` false means pending. `is_submitted` true means past, and `submitted_at` is set. There is no third status. A draft kept in the browser session does not appear on the list.

The list shows one row per `match_evaluations` record for the signed-in coach, including matches from a previous club.

## 3. List

Route `/evaluations`. Only the coach role can open it. The API returns rows for the signed-in coach and for nobody else.

One page, two sections, no tabs. No search, no tournament filter, and no pagination in this version.

**Pending** is on top. Pending rows use the oldest match date first. **Past** is below. Past rows use the newest match date first. A missing match date sorts after every dated match in that section. When two dates are equal, `created_at` breaks the tie in the same direction as the section.

Each section is a stack of cards on a phone and on a desktop. A card shows the two teams, the score when both scores exist, the match date (or "Data a definir" when it is missing), the tournament name, and the state. Pending uses the label **Pendente** and the button **Avaliar**. Past uses **Avaliada** and **Ver**. The same labels already used on the coach dashboard.

The section heading shows how many cards it contains. An empty pending section says "Nenhuma avaliação pendente." An empty past section says "Nenhuma avaliação enviada." Both sections stay on the page when they are empty. The page has a loading state and an error state.

The page title is **Avaliações**.

Tapping the fixture opens `/evaluations/:evaluationId`. The match name is its own link and opens `/matches/:id`. **Avaliar** and **Ver** open the evaluation, not the match.

Copy on this screen is Portuguese, in the same tone as the rest of the app.

## 4. How the coach opens it

The coach sidebar has an item **Avaliações** that goes to `/evaluations`. Player and organizer menus do not show it. The item shows the number of pending evaluations. The number is hidden when it is zero, and it is hidden while the sidebar is collapsed, the same way the invitations count behaves.

The **Avaliações** button on the coach profile goes to `/evaluations`.

## 5. Dashboard

The coach dashboard no longer renders the full evaluations table. It keeps a section, always visible, titled **Partidas para avaliar**.

The section lists at most the three oldest pending evaluations. Each row shows the two teams, the date, and **Avaliar**. It does not show the score or the tournament. Those stay on the full list. The section links to `/evaluations` with the label **Ver todas**.

When nothing is pending, the section shows "Nenhuma avaliação pendente." and the same link.

## 6. My Team

A finished match on My Team still has **Avaliar** or **Ver** for the signed-in coach's evaluation of that match. That button opens the evaluation. My Team does not become a second index.

## 7. Back and submit

**Voltar** returns to the screen that opened the form.

- From the list: "Voltar às avaliações", to `/evaluations`.
- From the dashboard: "Voltar ao painel", to `/`.
- From My Team: "Voltar ao time", to `/team`.

A direct visit or a refresh has no origin. **Voltar** then goes to `/evaluations` and reads "Voltar às avaliações".

After a successful submit, the coach lands on `/evaluations`. The match is in **Past** and is no longer in **Pending**.

## 8. API

`GET /coaches/me/match-evaluations` returns the signed-in coach's evaluations. Each item has the evaluation id, `isSubmitted`, `submittedAt`, `createdAt`, and the match: id, both teams, both scores, match date, status, and tournament name. `createdAt` is what breaks a tie when two matches share a date.

The list, the dashboard preview, and the sidebar count all read this response. The coach home payload may still include `matchEvaluations`. This version does not remove that field.

A coach cannot read another coach's list. Another role cannot call this route.

## 9. Out of scope

- Pagination, search, and a filter by tournament.
- Saving the in-progress draft on the server, or showing partial progress on the list.
- Editing an evaluation after it is submitted.
- Removing `matchEvaluations` from the coach home response.

## 10. Acceptance criteria

- [x] `/evaluations` lists the signed-in coach's evaluations in two sections: pending, oldest match first, and past, newest match first.
- [x] Evaluations from a previous club stay on the list. A coach with no current team still sees them.
- [x] A card shows teams, score, date, tournament, and state, and opens the existing evaluation form. The match name opens the match page.
- [x] The sidebar item **Avaliações** is coach-only and shows the pending count when it is greater than zero.
- [x] The profile button **Avaliações** opens `/evaluations`.
- [x] The dashboard shows at most the three oldest pending evaluations, stays visible when there are none, and links to the full list.
- [x] My Team still opens the evaluation for that match.
- [x] **Voltar** returns to the screen that opened the form, and to `/evaluations` when there is no origin.
- [x] A successful submit lands on `/evaluations`.
- [x] Another role, or another coach, cannot read this list.
- [x] The page works on a phone and on a desktop, with a loading state, an error state, and an empty state per section.
