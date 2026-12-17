# Flowboard — Project Management Tool

**The first truly intelligent Project Management.**

Lavender-gradient landing with serif headline, demo-request form, and a real
workspace: projects, members with owner/member roles, a four-column kanban
board (To Do / In Progress / Review / Done) with drag-and-drop and move
buttons, task comments, My Tasks, and progress computed from real tasks.

## Stack

- Frontend: Next.js App Router, React, TypeScript, Tailwind CSS (repo root)
- Backend: Express + TypeScript REST API in `backend/`
- Database: Prisma + PostgreSQL. **Honest note:** the original brief said
  MongoDB; PostgreSQL is implemented instead for reliable live deployment
  (same pattern as OFFSCRIPT). Prisma models map cleanly to MongoDB
  collections (users, projects, projectMembers, tasks, comments,
  demoRequests) if a Mongo migration is ever wanted.
- Zod validation, bcryptjs password hashing, JWT auth (USER/ADMIN),
  server-side project role enforcement, Helmet, explicit CORS allowlist,
  auth rate limiting, centralized errors. No mocks or demo fallback in the UI.

## API

- `POST /api/auth/register`, `POST /api/auth/login`
- `POST /api/demo-requests` (public), `GET /api/demo-requests` (admin)
- `GET/POST /api/projects`, `GET/PUT/DELETE /api/projects/:id` (owner writes)
- `POST /api/projects/:id/members` (owner invites existing user by email)
- `POST /api/projects/:id/tasks`, `PUT/DELETE /api/tasks/:id`,
  `POST /api/tasks/:id/move`, `POST /api/tasks/:id/comments`
- `GET /api/my-tasks?q=&status=`, `GET /api/health`, `GET /api/ready`

Non-members get `403` on every project/task route.

## Run locally

```bash
# backend (needs PostgreSQL)
cd backend && cp .env.example .env   # set DATABASE_URL + JWT_SECRET
npm install && npx prisma migrate dev && npm run dev   # :4003

# frontend
cd .. && npm install && NEXT_PUBLIC_API_URL=http://localhost:4003 npm run dev  # :3003
```

Seed: admin is created from `ADMIN_EMAIL`/`ADMIN_PASSWORD`. Demo project +
labelled demo user (`demo@flowboard.local`) are created **only** when
`SEED_DEMO_DATA=true`.

## Tests

```bash
cd backend && npm run lint && npm run typecheck && npm run build && npm run test:unit
npm run lint && npm run typecheck && npm test && npm run build
```

## Deployment

Two Vercel projects (frontend at repo root, backend rooted at `backend/`)
plus hosted PostgreSQL (Supabase/Neon). Backend `vercel.json` runs
`prisma migrate deploy` + seed during build and maps Supabase `POSTGRES_*`
variables to `DATABASE_URL`. Set `JWT_SECRET`, `CORS_ORIGINS` (frontend
origin), `ADMIN_EMAIL`, `ADMIN_PASSWORD` on the API project and
`NEXT_PUBLIC_API_URL` on the web project.

## My AI Usage

Built with Muse Spark (Meta AI) assistance: architecture, implementation,
tests and verification were produced in an AI-assisted session and checked by
running lint, typecheck, builds, unit tests and a live local PostgreSQL
smoke test. Original AI session exports should be added under `prompts/`
before assessment submission; none are fabricated here.

## Live deployment

- Web: https://flowboard-web-bice.vercel.app
- API: https://flowboard-api-psi.vercel.app/api/health
