# Sign-in limit, launcher and documentation (2026-12-07)

## Changes

| File | Change |
|---|---|
| `backend/src/middlewares/rateLimiters.js` | The auth limiter (10 per hour) no longer counts `GET` requests, so page loads cannot sign a user out. `POST`, `PUT` and `DELETE` are limited as before |
| `backend/tests/rateLimiters.test.js` | New test: 15 session checks pass, the 11th login attempt is refused |
| `package.json` (root, new) | `install:all`, `dev`, `test`, `build` |
| `scripts/dev.mjs` (new) | Runs backend, AI service and frontend together. No new dependency |
| `README.md` (new) | Setup, run, test, known limitations |
| `ai-service/README.md` | Points to the single run command |
| `docs/SRS_Rail_Egypt.md` | Version 1.4: FR-21 to FR-27, UC-23 to UC-27 (both diagrams), SF-23 to SF-25, NFR-P05, NFR-R04, architecture, interfaces, glossary, evolution, endpoints |

## Verification

- Backend tests: 19/19 pass with a database configured. Without one, 2 extra failures come from test cleanup hooks.
- `npm run dev`: backend and frontend answered, the AI service was skipped (no `.venv`), and all servers stopped when the process tree was killed. Ctrl+C itself was not tried.
- `/api/routes/recommend` answered in 11 to 72 ms with 160 candidate journeys and no AI service. A slow or hanging AI service was not timed.
- 15 session checks in a row were accepted.

## Not verified

- The real Python model and the launcher's AI branch (packages not installed).
- The Mermaid and PlantUML diagrams were edited but not rendered.

## Noticed in the SRS, not changed

Section 8.3 gives the cookie name as `accessToken` and the API address as port 3000. The code uses `token` and port 4000.
