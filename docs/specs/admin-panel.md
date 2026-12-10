# SPEC — Admin panel

## 1. Objective

Add a simple admin area so a system administrator can look up and manage Footballer+ entities.

The focus is operational coverage, not a polished visual experience. The screen keeps the product's colors and basic components, and it can be more direct: tables and forms.

## 2. Access and authentication

Create a specific admin login.

Requirements:

- administrator authentication;
- a way to mark users who have admin permission;
- protected admin routes;
- a permission check on the backend for every operation;
- ordinary users cannot call admin endpoints.

Hiding a link in the frontend is not enough. Authorization is enforced on the server.

How the first administrator is provisioned is decided during implementation. A normal user must not be able to promote themselves.

## 3. Interface

A simple admin page that keeps:

- the Footballer+ color palette;
- the existing type and basic components;
- clear navigation;
- tables with actions;
- straightforward create and edit forms;
- a confirmation before deletes.

Elaborate dashboards and decoration are not required.

## 4. Entity management

The panel lets an admin list, add, edit, and remove records of the system's entities.

The full list must be checked against the current data model. The intent is broad admin coverage, not a second implementation of the business rules.

Entities to consider:

- users and profiles;
- players;
- coaches;
- teams;
- tournaments;
- team registrations;
- matches;
- match events;
- stats and evaluations;
- achievements and awards;
- invitations and relations between users;
- notifications;
- any other persisted domain entity.

That list is a starting inventory. Before implementation, compare it with the current schema so a relevant entity is not left out.

## 5. Operations

For each entity, where it applies:

- list records;
- view details;
- search;
- create;
- edit;
- delete.

Fields and validation follow the domain rules. Admin access must not be a way to store inconsistent data.

## 6. Deletes and integrity

Deletes can affect related rows.

Before a hard delete:

- check dependencies and relationships;
- respect integrity constraints;
- ask for a clear confirmation;
- say when an entity cannot be removed because something still depends on it;
- prefer archive or deactivation when a physical delete would drop history that should stay.

The delete policy is defined per entity.

## 7. Security and audit

- Every admin operation checks authorization on the backend.
- Do not expose credentials or secrets in the frontend.
- Ordinary users cannot change an admin role.
- When practical, record who performed a sensitive admin operation.
- Errors must not leak internal database or application details.

## 8. Acceptance criteria

- [x] Admins have a login flow.
- [x] Users without permission cannot open the admin pages.
- [x] Admin endpoints are also protected on the backend.
- [x] The admin can list the entities in scope.
- [x] Records can be created when the entity allows it.
- [x] Records can be edited when the entity allows it.
- [x] Records can be deleted or deactivated according to that entity's policy.
- [x] Deletes ask for confirmation.
- [x] Relationships and database integrity are respected.
- [x] Errors are understandable.
- [x] The interface keeps Footballer+'s basic visual identity.
- [x] The panel works on desktop and is usable on smaller screens.
