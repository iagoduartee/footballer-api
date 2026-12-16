# SPEC — Health check

## 1. Objective

Give operators a simple way to tell whether the Footballer+ API process is up or down.

The check answers one question: is the API listening and able to answer HTTP? It is not a product feature, and it is not a database check.

## 2. Route

- Method: `GET`
- Path: `/health`
- The path stays outside the `/api` prefix used by the rest of the API.
- No authentication. Render, uptime monitors, and local scripts must be able to call it without a token.

Example:

```
GET https://footballer-api-s5q3.onrender.com/health
```

## 3. Up and down

The API is **up** when `GET /health` returns HTTP `200` and the body `{ "status": "ok" }`.

The API is **down** when the request times out, the host is unreachable, or the response is not that successful check.

A process that never starts listening is down, even if the failure began in the database connection. Nest retries TypeORM on boot. If those retries fail, the app does not bind a port, and `/health` cannot answer.

## 4. Response

The body is only:

```json
{ "status": "ok" }
```

Do not add version, environment, host, latency, or error details. The route is public, so the payload stays small and reveals nothing internal.

## 5. Consumers

- Render and other uptime monitors;
- local scripts that confirm the API is running before they continue.

The Footballer+ UI does not call this route and does not show a status page.

## 6. Out of scope

- checking whether PostgreSQL or Supabase is reachable;
- a second readiness route such as `/health/ready`;
- an admin-only health endpoint;
- a status indicator in the product UI;
- a public status page.

A later readiness check can be specified separately if operators need to distinguish "the process is up" from "the database answers".

## 7. Acceptance criteria

- [x] `GET /health` is public and needs no login.
- [x] The route is available at `/health`, outside the `/api` prefix.
- [x] A listening API returns HTTP `200`.
- [x] The body is exactly `{ "status": "ok" }`.
- [x] The response exposes no secrets or internal details.
- [x] The product UI does not depend on this route.
- [x] Operators can treat a failed or missing response as the API being down.
