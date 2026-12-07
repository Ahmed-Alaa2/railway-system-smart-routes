# Phase 5: Route Planner frontend (2026-12-07)

No backend code, API contract or dependency changed in this phase.

## 1. Modified files

| File | Change |
|---|---|
| `frontend/src/router/index.jsx` | Imports `RoutePlannerPage`; adds `/route-planner` inside the passenger `ProtectedRoute` |
| `frontend/src/components/layout/Navbar.jsx` | One "Route Planner" link (desktop and mobile menus) |

## 2. New files (under `frontend/src/`)

| File | What it does |
|---|---|
| `pages/passenger/RoutePlannerPage.jsx` | Puts the page together: loads data, cancels stale requests, holds search, weights, replan and heatmap hour |
| `store/routePlannerStore.js` | Replay state and the actions `play`, `pause`, `step`, `reset`, `setSpeed`, `highlightStation`, `highlightSegment`, `setPriority`, plus `loadTrace`. Priority and speed are checked against fixed lists |
| `api/routePlanner.api.js` | Calls `recommend`, `delay-heatmap`, `model-info`; one error message helper. `/api/ai/status` is not called because `model-info` already reports availability |
| `config/animationConfig.js` | All durations, speeds, colours, line widths and easing |
| `data/egyptStationsLayout.js` | Schematic station positions, north to south, keyed by city |
| `components/routePlanner/SearchForm.jsx` | Stations, swap, date (tomorrow by default), priority |
| `components/routePlanner/RouteCard.jsx` | One result: totals, legs, explanation, delay-source badge, "View journey" or "Multi-leg booking coming soon" |
| `components/routePlanner/DelaySourceBadge.jsx` | "AI Model" or "Historical" |
| `components/routePlanner/NetworkGraphCanvas.jsx` | Presentational map driven by the store and the trace; final path, broken legs, alternative |
| `components/routePlanner/NetworkMap.jsx` | SVG frame and station dots shared with the heatmap |
| `components/routePlanner/ReplayControls.jsx` | Play/Pause, Step, Reset, Speed, step counter, "Trace truncated" |
| `components/routePlanner/WeightSliders.jsx` | Time, price, delay, transfers (350 ms debounce) |
| `components/routePlanner/ReplanPanel.jsx` | "Cancel this trip" or "Take train out of service", and restore |
| `components/routePlanner/DelayHeatmap.jsx` | Hour slider, coloured map, date/month/weekday used, table |
| `components/routePlanner/ModelInfoPanel.jsx` | MAE, RMSE, R² against the baseline, top 5 features, simulated-data note |
| `components/routePlanner/graphUtils.js` | Curved edges and what the trace has revealed at a given step |
| `components/routePlanner/useDebouncedValue.js` | Debounce hook |

## 3. How it behaves

- **Custom weights:** moving a slider adds a fourth "Custom" card. Choosing a preset removes it.
- **Replay:** before Play, the map shows the selected route. During replay: visited stations and improved legs in cyan, then the final path in gold.
- **Truncated trace:** the final path is drawn from the route segments.
- **Live replan:** the lost leg turns red, then the alternative appears in green. All cards reflect the exclusion until you restore. Changing priority or searching again clears it.
- **Direct routes** link to `/journeys/:id`.

## 4. Verification

`npm run build` passes (the existing large-chunk warning remains). Run in the in-app browser against a temporary MariaDB database.

| Check | Result |
|---|---|
| Sign in, open page from Navbar | Works |
| Cairo → Aswan search | Three different cards |
| Step, Play, Pause, Reset, speed 4x | Work; Pause holds the step |
| Sliders | One request after a burst of moves; Custom card appears |
| Live replan, restore, no alternative | Work |
| No date | 300 steps, "Trace truncated", path drawn from segments |
| Heatmap hour | One request after a burst; date, month, weekday shown |
| Model info and "AI Model" badge | Work **with a fake service** (see below) |
| Python stopped | No errors; model panel says offline; badge turns Historical |
| Backend stopped | Readable error message |
| Same origin and destination | Button disabled, message shown |
| "View journey" | Opens the journey's seat page |
| Mobile width 375 px | No horizontal scrolling |

Python-down detail: the badge can stay "AI Model" for up to 60 seconds, because the backend caches predictions that long. The model panel updates at the next search.

## 5. Not verified

- **The real Python model.** A small fake service with made-up delays stood in for it; the metrics it returned were your `metrics.json`.
- **Reduced motion.** Implemented (no drawing or shake, alternative shown at once) but not run in a browser.
- **Keyboard and screen-reader use.** Labels and live regions are in place; not tested by hand.
- **Your MySQL.** Only the temporary database was used.
- No automated frontend tests (the project has no frontend test setup).

## 6. Existing problems found (item 1 was fixed afterwards, see 03)

1. `/api/auth` allows 10 requests per hour, and that includes the sign-in check run on page loads. A few refreshes can sign you out. (Found by reading the code.)
2. The global limit of 100 per 15 minutes covers `/api/stations`.
3. `/journeys/:id` showed "Train: —" for the journey opened from the planner.
