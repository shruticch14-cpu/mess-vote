# 🍛 Mess Vote

A weekly food-voting app for hostel/college messes. Instead of one fixed menu that
half the mess doesn't want, the mess organizer posts up to 5 food options per meal
per day, and students vote for what they actually want to eat.

## The problem it solves

Mess menus are usually fixed and decided without asking anyone. This app lets the
mess organizer offer real choices, lets students vote, lets students mark favorite
foods (and get notified the moment that food is scheduled), and gives students a
"salad bar" box to type in food requests — which the organizer can approve, notifying
the student that their request is actually being cooked.

## Features (mapped to the assignment requirements)

1. **Authentication** — Sign up, log in, log out. Session is a secure HTTP-only cookie.
   The very first person to ever sign up automatically becomes the **mess organizer
   (admin)**; everyone after that is a **student**.
2. **CRUD** — Menu options, votes, favorites, and food requests can all be created,
   read, updated, and deleted through the app.
3. **Core business flow** — Organizer posts the week's menu (up to 5 options per
   day/meal) → students vote once per meal per day (can change their mind anytime)
   → students mark favorites and get auto-notified when a favorite is scheduled →
   students submit food requests → organizer approves/declines → student gets
   notified if approved.

## Tech stack

- **Next.js 16** (App Router) — both the frontend pages and the backend API routes
  live in one project
- **PostgreSQL** — the database (hosted for free via Vercel's built-in Postgres
  add-on, powered by Neon)
- **`pg`** — a lightweight, direct SQL driver (no heavy ORM, so there's nothing extra
  to install or configure)
- **`bcryptjs`** — securely hashes passwords (never stored in plain text)
- **`jose`** — signs and verifies the login session token stored in a cookie
- **Tailwind CSS** — styling
- **Vercel** — free hosting, connected directly to this GitHub repo

## Project structure

```
app/
  api/              -> backend endpoints (auth, menu, vote, favorites, requests, notifications)
  dashboard/        -> student's weekly voting screen
  admin/            -> organizer's menu-posting + request-review screen
  favorites/        -> manage favorite foods
  requests/         -> "salad bar" food request box
  notifications/    -> list of alerts
  login/ signup/    -> auth pages
components/         -> shared NavBar
lib/
  db.js             -> database connection + query helper
  auth.js           -> session (login) helper functions
db/
  schema.sql        -> run this once to create the database tables
```

## Running it on your own computer (optional — only if you want to test locally)

You need Node.js installed and a PostgreSQL database (local or free cloud one).

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in:
   - `DATABASE_URL` — your Postgres connection string
   - `JWT_SECRET` — any random long string
3. Run the SQL in `db/schema.sql` against your database once, to create the tables.
4. `npm run dev`
5. Open `http://localhost:3000`

## Deploying it for real (this is what actually matters for submission)

1. Push this repo to GitHub.
2. Create a free Vercel account, import this GitHub repo.
3. In the Vercel project, add the built-in "Postgres" storage integration
   (free tier, no credit card) — this automatically fills in `DATABASE_URL`.
4. Add one more environment variable: `JWT_SECRET` (any random text).
5. Run `db/schema.sql` once inside Vercel's Postgres query editor.
6. Redeploy. Your live link is ready.

## Test credentials for reviewers

Sign up creates a real account. The **first account ever created on the deployed
app becomes the admin (mess organizer)** automatically — all accounts after that
are students. Suggested test accounts to create when demoing:

- Admin: sign up first with any email, e.g. `admin@mess.com` / `admin123`
- Student: sign up second, e.g. `student@mess.com` / `student123`

## Known limitations

- Notifications are in-app only (no email/SMS/push).
- One menu is scoped per calendar week (Monday–Sunday); there's no admin edit
  history log.
- No password-reset flow yet.
