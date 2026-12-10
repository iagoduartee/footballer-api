# SPEC — Mobile layout and language

## 1. Objective

Fix usability on small screens and remove English copy that shows up in an interface that is supposed to be in Portuguese.

Common product terms, such as **Onboarding**, may stay in English when they make sense. The goal is not to translate every technical word. The experience has to stay consistent.

## 2. Language scope

Review copy across the app, including:

- success and error messages;
- form validation;
- authentication messages;
- notifications and empty states;
- buttons, titles, descriptions, and menus;
- loading messages;
- confirmation dialogs;
- feedback when an action fails.

### Login and authentication

A login error must not appear in English. Show a clear Portuguese message, without internal details from the auth provider.

Examples:

- "E-mail ou senha inválidos."
- "Não foi possível entrar. Tente novamente."
- "Preencha os campos obrigatórios."

The exact wording can follow the message style the product already uses.

## 3. Mobile fixes

Review pages and components at small widths, in this order:

- navigation;
- forms and inputs;
- cards;
- tables;
- modals and drawers;
- main banners;
- headers and actions;
- spacing and alignment.

Shrinking the desktop layout is not enough. The content has to reflow and stay usable.

## 4. Shared banner on Profile and My Team

**Profile** and **My Team** use the same main banner component, and both break on mobile.

Fix the shared component so that it:

- does not clip content;
- wraps long names and descriptions;
- rearranges avatar, info, and actions;
- does not stack buttons on top of each other;
- keeps a clear visual hierarchy;
- keeps the current desktop look where possible.

The fix must serve both screens. Do not fork the component into two solutions.

## 5. Zoom when an input is focused

On mobile, focusing an input zooms the page, and the zoom can stick after the field blurs.

Fix that so that:

- the user can fill the field without an unexpected zoom;
- the page returns to the normal frame after editing;
- the user does not have to pinch back out to keep navigating;
- the fix does not hurt accessibility or readability.

Look first at the input font size and at the viewport behavior in mobile browsers.

## 6. Acceptance criteria

- [x] Authentication messages are in Portuguese.
- [x] Success and error messages are not in English unless there is a reason.
- [x] Accepted product terms, such as Onboarding, may stay in English.
- [x] Profile works at mobile widths.
- [x] My Team works at mobile widths.
- [x] The shared banner does not clip or overlap content.
- [x] Focusing an input does not zoom the page unexpectedly.
- [x] Leaving an input leaves the page at the right scale.
- [x] Modals, cards, menus, and forms stay usable on mobile.
- [x] Desktop does not regress visually.
