# Rail Egypt: Railway Management System

React + Vite frontend, Node.js + Express backend, MySQL, and an optional Python (FastAPI) delay-prediction service.

The **Smart Route Planner** (`/route-planner`) recommends routes with train transfers using Dijkstra on a Time-Expanded Graph and expected delays.

> **All delay data is simulated.** The model's metrics show that it learned the seeded patterns, not how accurate it would be on real trains.

## Requirements

- Node.js 22
- MySQL 8
- Python 3 (only for the AI service)

## First-time setup

On Windows, clone with `git clone -c core.longpaths=true <url>` (some paths under `frontend/skills` are very long).

1. Install the Node dependencies:

   ```
   npm run install:all
   ```

2. Copy `backend/.env.example` to `backend/.env` and set the database password and `JWT_ACCESS_SECRET`.
   Set `PORT=4000`. The frontend expects the backend there (see `frontend/.env.example`).

3. Create the database (empty server):

   ```
   mysql -u root -p -e "source backend/src/queries/schema.sql"
   mysql -u root -p -e "source backend/migrations/004_add_delay_and_coords.sql"
   ```

   For a database created earlier, apply only the migrations it is missing.

4. The seed script expects train `T001`, which it does not create. On a new database add it first:

   ```sql
   INSERT INTO train (train_number, type, driver_name, status) VALUES ('T001', 'express', 'Sample Driver', 'active');
   ```

5. Seed the route network. Journeys are scheduled for the next 5 days, so **run this again before a demo**:

   ```
   cd backend
   node scripts/seedRouteNetwork.js            # or: --days-ahead 14
   ```

6. To create an administrator, set the `SUPER_ADMIN_*` values and run `node scripts/seedSuperAdmin.js` in `backend`.
   Passenger registration needs `BREVO_API_KEY` and `SMTP_SENDER` in `backend/.env` to email the one-time code.

7. Optional AI service:

   ```powershell
   cd ai-service
   python -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt
   ```

## Run everything

```
npm run dev
```

This starts the backend (port 4000), the AI service (port 8000, when `ai-service/.venv` exists) and the frontend (<http://localhost:5173>). Press Ctrl+C to stop.
Without the AI service the planner uses historical average delays and shows a "Historical" badge.

## Tests and build

```
npm test        # backend tests; needs the database settings in backend/.env
npm run build   # frontend production build
```

## Documentation

- [Software Requirements Specification](docs/SRS_Rail_Egypt.md)
- [Route planner API contracts](docs/contracts.md)
- [AI delay service](ai-service/README.md)
- [Change notes, December 2026](docs/changes/)

## Known limitations

- Multi-leg routes cannot be booked yet.
- Seeded trains can be scheduled on two trips at once.
- The auth routes allow 10 `POST`/`PUT`/`DELETE` requests per hour per IP; all other routes except the planner share 100 requests per 15 minutes.
