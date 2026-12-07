# Mystery Maze: The Detective Files

An interactive MERN mystery investigation game. Players explore five atmospheric case files, collect evidence, question suspects, connect related discoveries, submit a theory, unlock the next case, and persist their progress in MongoDB.

## Requirements

- Node.js 18+
- MongoDB (local or MongoDB Atlas)

## Setup

```powershell
npm install
Copy-Item server\.env.example server\.env
```

Update `server\.env` with a MongoDB connection string and a long `JWT_SECRET`. The seed script also creates the admin account configured by `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

Seed the game:

```powershell
npm run seed
```

Run the API and Vite client together:

```powershell
npm run dev
```

- Client: `http://localhost:5173`
- API: `http://localhost:5000`

To run separately, use `npm run server` and `npm run client`. For a production client bundle, run `npm run build`.

## Features

- JWT registration/login with bcrypt password hashing
- MongoDB-backed users, cases, progress, achievements, and leaderboard
- Five seeded investigations with object hotspots, clue inventory, suspect statements, evidence connections, theory validation, and locked progression
- Resume support through `PlayerProgress`
- Protected player routes and role-protected admin route/API
- Responsive detective dashboard, case files, profile, leaderboard, and admin room
- User-initiated Web Audio ambience with a persistent sound preference; it never autoplays

## API overview

Authentication is sent as `Authorization: Bearer <token>`.

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/cases`, `GET /api/cases/:id`
- Admin: `POST|PUT|DELETE /api/cases/:id`
- `GET /api/progress`, `GET /api/progress/:caseId`
- `POST /api/progress/start`, `PUT /api/progress/:caseId`, `POST /api/progress/:caseId/complete` (send `finalTheory` with `responsible`, `motive`, `happened`, and `evidenceNames`)
- `GET /api/leaderboard`, `GET /api/leaderboard/achievements`

All game content is original fictional material.
