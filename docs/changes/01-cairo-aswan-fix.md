# Cairo to Aswan demo fix (2026-12-07)

## 1. Handoff check

| Claim | Result |
|---|---|
| Phase 1–4 files exist | Yes, in one commit (`96408b6`) |
| 11 stations, 24 routes, 384 completed, 145 scheduled | Matches on a fresh database |
| 15/15 tests | Matches when `DB_*` is set. Without it, 2 extra failures appear from the test cleanup hooks |
| Planner constants and priority presets | Match |
| Rate limiters and the 4 endpoints | Match (read in code; not called over HTTP) |
| Model metrics | Match `ai-service/models/metrics.json` (model not re-run) |
| Python 3.14 venv in `ai-service/.venv` | Not in the repo; this machine has 3.12 and 3.13 only |
| Cairo → Aswan fix already applied | No |

## 2. Changes

### 2.1 `backend/scripts/seedRouteNetwork.js`: three new daily journeys

| Route | Train | Departs | Arrives |
|---|---|---|---|
| Luxor → Aswan | T006 | 14:45 | 17:10 |
| Cairo → Minya | T001 | 07:20 | 09:40 |
| Minya → Luxor | T004 | 09:55 | 14:25 |

- They go through the existing daily schedule, so `--days-ahead` applies. A second run adds 0 rows.
- Ride times are 10–15 minutes shorter than the seed's express baselines. Without this the cheaper path does not win under the `cheapest` weights.
- **Not as you suggested:** fares depend only on distance (`pricing.js`), so a direct express cannot cost more and a normal train cannot cost less. The options differ in price because their paths differ in length. Pricing and weights are unchanged.
- **Side effect:** Cairo → Luxor `cheapest` now uses the new 07:20 chain (same EGP 335, 7h 5m instead of 7h 45m). Its three options are still different.

### 2.2 `backend/src/services/routePlanner.service.js`: explanations

- New sentence "Same route as the … option(s)." when presets return the same journeys.
- A variant ending ", on a different date." when the trains and clock times match on another day.
- "No faster alternative exists for this search." on `fastest`, and "No cheaper alternative exists for this search." on `cheapest`.
- These two claims are checked by two extra Dijkstra runs (pure time, pure price) within the same date, exclusion and transfer limits.
- The response shape is unchanged, so `docs/contracts.md` needs no change.

### 2.3 `backend/tests/routePlanner.test.js`: three new tests

1. Shared route, and no faster or cheaper alternative.
2. Same itinerary on a different date.
3. No "no cheaper alternative" claim when a cheaper route exists but was not selected.

Result: **18/18 pass**.

### 2.4 `backend/scripts/demoRoutePlanner.js`: heading

Demo 1's heading now reads "Fastest vs Cheapest vs Safest"; the old one named the Asyut path.

## 3. New Cairo → Aswan output

Delay source: `historical_average` (Python service not running). Times are Cairo local.

| Priority | Path | Trains (dep–arr) | Duration | Price (EGP) | Expected delay | Transfers |
|---|---|---|---|---|---|---|
| Fastest | Cairo → Luxor → Aswan | 08:00–14:30, 14:45–17:10 | 9h 10m | 457.50 | 79.0 min | 1 |
| Cheapest | Cairo → Minya → Luxor → Aswan | 07:20–09:40, 09:55–14:25, 14:45–17:10 | 9h 50m | 442.50 | 109.6 min | 2 |
| Safest | Cairo → Aswan | 07:00–19:30 | 12h 30m | 450.00 | 58.6 min | 0 |

Explanations:

- **Fastest:** "Selected for fastest: 9h 10m, EGP 457.5, 1 transfer (15 min at Luxor) — saves 200 min compared to alternative option. No faster alternative exists for this search. Highest segment delay: Cairo - Luxor (~54.7 min expected)."
- **Cheapest:** "Selected for cheapest: 9h 50m, EGP 442.5, 2 transfers (15 min at Minya, 20 min at Luxor) — saves EGP 15 compared to higher-fare options. No cheaper alternative exists for this search. Highest segment delay: Minya - Luxor (~46 min expected)."
- **Safest:** "Selected for safest: 12h 30m, EGP 450, direct (0 transfers) — avoids 51 min of expected delay vs riskier alternatives. Highest segment delay: Cairo - Aswan (~58.6 min expected)."

Before the fix (same setup): fastest and cheapest were both 9h 30m / EGP 450 via Asyut; safest was the direct 12h 30m / EGP 450.

The results were the same for no date and for each of 2026-12-08 to 2026-12-12.

## 4. Not verified, and limits

- **Model delays not tested.** The Python packages are not installed here. `safest` depends on delays and may pick a different train with the model.
- The check used a temporary MariaDB 10.4 database, not your MySQL. I added stand-in trains T001–T003, which the repo does not create.
- The `cheapest` win is narrow: weighted cost 482.0 against 483.5. Changing weights or these times can undo it.
- The price gaps are small (EGP 7.50 between neighbouring options).

## 5. Found along the way (not changed)

1. The seed does not create T001 and skips its journeys silently if it is missing. Fastest and cheapest above both need it.
2. Seeded trains overlap (one train on two trips at once), including the new T001 and T004 rows. This matters when Live Replan excludes a whole train.
3. With no date, the Cairo → Aswan trace is truncated at 300 steps and contains **no** `path` steps.
4. `globalLimiter` runs before `cors`, so its 429 responses reach the browser as network errors.
5. Cloning on Windows fails without `git config core.longpaths true` (long paths in `frontend/skills`).
