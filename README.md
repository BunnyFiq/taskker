# Student Task Web App
**SSE3308 — Web Application Development | Assignment (10 Marks)**

A secure, serverless task management application built with React and Supabase.

> **Note on tech stack:** This assignment was originally scoped around Firebase.
> It was implemented using Supabase instead, which provides equivalent services
> (Authentication, a real-time Postgres database, and serverless Edge Functions).
> The mapping table below shows how each Firebase requirement is fulfilled.

## Live Demo
https://taskker-mo6o.vercel.app/

## Tech Stack
- **React** (Vite) — frontend UI and state management
- **Supabase Auth** — user registration, login, logout
- **Supabase Postgres Database** — stores task records, with real-time subscriptions
- **Supabase Edge Functions** — serverless backend logic for create, toggle, delete, and edit
- **Vercel** — frontend hosting, auto-deploys from GitHub

## Features
- Register, login, logout (Supabase Auth)
- Real-time task dashboard with live stat cards (Total / Completed / Pending)
- Create, toggle complete/incomplete, edit, and delete tasks — all enforced
  server-side through Edge Functions
- Profile tab — view account info and edit display name / student ID
- Fully responsive layout (mobile bottom nav, tablet/desktop sidebar)
- Row Level Security on the database, ownership checks in every function

## Firebase → Supabase Mapping

| Requirement | Firebase | Supabase (used here) |
|---|---|---|
| Authentication | Firebase Authentication | Supabase Auth (email/password) |
| Database | Cloud Firestore | Postgres `tasks` table |
| Real-time updates | `onSnapshot()` | `postgres_changes` Realtime subscription |
| Serverless writes | Callable Cloud Functions | Edge Functions (Deno) |
| UID verification | `request.auth.uid` | JWT verified via `supabase.auth.getUser()` |
| Admin bypass | Admin SDK bypasses Security Rules | `service_role` key bypasses RLS |
| Row-level protection | Firestore Security Rules | Row Level Security (RLS) policy |
| Ownership check | `doc.data().uid !== uid` | `existing.user_id !== uid` |

## Setup Instructions (run locally)

1. Clone this repository and install dependencies:
   ```bash
   git clone https://github.com/YOUR_USERNAME/taskker.git
   cd taskker
   npm install
   ```
2. Create a `.env` file in the project root with your own Supabase project values
   (see `.env.example` for the required keys):
   ```env
   VITE_SUPABASE_URL=your_project_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```
3. In your Supabase project's SQL Editor, run `supabase/schema.sql` to create
   the `tasks` table, grants, and Row Level Security policy.
4. Enable Realtime on the `tasks` table: **Database → Publications →
   supabase_realtime** → toggle `tasks` on.
5. Run the app locally:
   ```bash
   npm run dev
   ```

## Deployment Instructions

**Edge Functions (Supabase CLI):**
```bash
supabase login
supabase link --project-ref your-project-ref
supabase functions deploy create-task
supabase functions deploy toggle-task
supabase functions deploy delete-task
supabase functions deploy edit-task
```

**Frontend (Vercel):**
This project auto-deploys to Vercel on every push to the `main` branch.
Environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) are
configured in the Vercel project settings, not committed to this repo.

## Security Model

- **Reads** go directly from the browser to Postgres, filtered by a Row Level
  Security policy so a user can only `SELECT` rows where `user_id = auth.uid()`.
- **Writes** (create, toggle, edit, delete) are only possible through Edge
  Functions. Each function independently verifies the caller's JWT, validates
  input, and checks that `task.user_id` matches the caller's UID before making
  any change. Direct client-side writes are blocked by RLS (no `INSERT`/
  `UPDATE`/`DELETE` policy exists for the `authenticated` role).
- **CORS** on all Edge Functions is restricted to this app's production domain
  only, as defense-in-depth on top of the JWT/ownership checks above.
- Supabase account credentials and the `service_role` key are never committed
  to this repository or shared; they are the only way to bypass the
  protections above, and are kept private.

## Known Scope Decisions
- The sidebar/nav includes Dashboard, Profile, and Logout — no separate
  "Tasks" page, since the Dashboard already shows the full task list.

## Testing User Isolation
1. Register Student A, add a few tasks.
2. Log out, register Student B — confirm their dashboard is empty.
3. Add tasks as Student B, confirm Student A's tasks never appear.
4. Log back in as Student A, confirm nothing changed.
5. (Shown in demo video) Attempt to call `toggle-task` with Student A's task
   ID while logged in as Student B — Edge Function returns `404 Task not
   found`, proving ownership is enforced server-side, not just hidden in the UI.