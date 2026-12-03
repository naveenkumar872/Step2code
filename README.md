# Step2Code

A learning platform that teaches first-year college students how to **think, approach a question and turn the solution into code**.

This is a working front-end prototype. All student and class data is sample data in `src/data/`.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173.

| Command             | What it does                         |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the dev server with hot reload |
| `npm run build`     | Type-check and build to `dist/`      |
| `npm run preview`   | Serve the production build locally   |
| `npm run typecheck` | Type-check only                      |

## Pages

| URL                           | Page                        | Covers                         |
| ----------------------------- | --------------------------- | ------------------------------ |
| `/`                           | Landing page                | Pitch, method, features, FAQ   |
| `/login`                      | Login (student / faculty)   | Mock sign-in                   |
| `/app`                        | Student dashboard           | Interest, path, daily set      |
| `/app/learn`                  | Concepts                    | What a program is, variables, if/else, loops |
| `/app/logic`                  | Logic gym                   | Patterns, comparing, tracing   |
| `/app/problems/canteen-bill`  | Guided problem (5 steps)    | Approach + solution to code    |
| `/app/debug`                  | Debug lab                   | Error translator, spot the bug |
| `/app/progress`               | My progress                 | Streaks, skills, revision      |
| `/app/teacher`                | Faculty dashboard           | Who is stuck, on what          |
| `/app/playground`             | Python playground           | Real Python in the browser     |

## Tech

- React 18 + TypeScript + Vite
- React Router for pages
- Plain CSS with design tokens (`src/styles/tokens.css`)
- [Pyodide](https://pyodide.org) runs real Python 3 in the browser (downloaded on first run, needs internet)
- lucide-react icons, Fontsource fonts (bundled, work offline)

## Project structure

```
src/
  App.tsx                 routes
  main.tsx                entry point
  styles/                 tokens, base, components, app shell, landing
  lib/                    progress/XP context, Python runner, highlighter, utils
  data/                   problems, errors, sample students
  components/
    layout/AppLayout.tsx  sidebar + top bar
    ui/                   Card, CodeBlock, Feedback, PythonEditor, Logo
  pages/
    Landing.tsx, Login.tsx, NotFound.tsx
    app/                  Dashboard, Concepts, Logic, Debug, Progress, Teacher, Playground
    solve/                ProblemPage and its 5 step components
```

## Adding a problem

Add a `Problem` object to `src/data/problems.ts` and register it in `problems`. It becomes available at `/app/problems/<slug>`.
The code step (`StepCode.tsx`) is currently written for the canteen problem; making it data-driven is the next step.

## Next steps

- Real payments (Razorpay) and a real database when users grow
- More problems and a data-driven code step
- C / Java tracks
- Hindi and Tamil explanations

## Backend, accounts and payments

`server/index.mjs` is a small Node server with no dependencies. It handles:
- student and admin accounts, with separate HttpOnly session cookies per role
- the admin "Paid content" switch and the plan prices
- demo payments (`/api/pay/order` then `/api/pay/confirm`)
- each student's progress, synced from the browser

### Where data is stored

| Setup | Storage |
|---|---|
| `server/.env` has the Supabase keys (and on Render) | **Supabase**: passwords in Supabase Auth; profiles, payments, progress and settings in 4 tables |
| No Supabase keys (local development) | One JSON file, `server/data/db.json` |

### Supabase setup (one time)

1. Create a project. Region: South Asia (Mumbai).
2. In **SQL Editor**, run all of `server/supabase/schema.sql`. It creates the tables, locks them with Row Level Security, and gives access only to the server's secret key.
   An older project also needs `server/supabase/002_plan_expiry.sql` (plan end dates).
3. Copy `server/.env.example` to `server/.env` and fill in `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` and `ADMIN_INVITE_CODE`.
4. In **Authentication → Rate Limits**, raise the sign-in limit (for example 200–300 per 5 minutes). Every login reaches Supabase from your one server.

The server creates the two demo accounts by itself on first start.

**Never put the secret key in the website code or in git.** `server/.env` is git-ignored.

### Running it

| Command | What it does |
|---|---|
| `npm run dev` | API on :8787 + Vite on :5173 (Vite forwards `/api`) |
| `npm run build` then `npm start` | One process: serves `dist/` and the API on `PORT` |

### Demo accounts

| | Email | Password |
|---|---|---|
| Student | `student@demo.step2code` | `demo1234` |
| Admin | `admin@demo.step2code` | `demo1234` |

Or press **Demo student** / **Demo admin** on the login page.

New admin accounts need the invite code. The demo code is `STEP2CODE-ADMIN`; set your own with `ADMIN_INVITE_CODE`.

### Settings (environment variables)

| Variable | Meaning |
|---|---|
| `PORT` | port for `npm start` (hosts set this) |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` | Supabase project (set them on Render under Environment) |
| `DATA_DIR` | folder for `db.json`, used only without Supabase |
| `SESSION_SECRET` | secret for signing session cookies (defaults to a random one stored in `db.json`) |
| `ADMIN_INVITE_CODE` | code needed to register an admin |
| `ENABLE_DEMO_ADMIN` | `true`/`false`. **Off in production by default**: a public demo admin would let anyone manage your site |
| `ENABLE_DEMO_STUDENT` | `true`/`false` (default on) |
| `DEMO_PAYMENTS` | `true`/`false`. **Off in production by default**: students ask the admin to activate plans until Razorpay is connected |
| `PLAN_MONTHS` | how long one payment lasts (default 3) |

### Paid content rules (`src/lib/access.ts`)

- **Paid content OFF:** everything is free.
- **Paid content ON:** the first item of every section is free.
- **Plan length:** each payment lasts `PLAN_MONTHS` (3).
  - Renewing adds 3 months after the current end date.
  - Basic → Premium costs the difference and keeps the end date.
  - When the end date passes, the student is back on Free.
  - **Basic:** the whole C course and Problems.
  - **Premium:** also Logic gym and all of Bug Hunt, including interview mode and mock tests.

### Real payments

Replace the demo confirm step with Razorpay:
1. Create a Razorpay order in `/api/pay/order`.
2. Open Razorpay Checkout in `src/pages/app/Pricing.tsx`.
3. Verify the payment signature (or webhook) before setting the plan.

## Content protection (paid content never reaches free users)

Paid content is split into separate files at build time, and the live server sends each one only to a signed-in student whose plan includes it. While "Paid content" is OFF, everyone gets everything.

| Area | Free (anyone) | Paid file (sent only to entitled students) |
|---|---|---|
| C course | first lesson of every module | every other lesson, one file per lesson (Basic) |
| Problems | `data/practice.free.ts`, `data/worked.free.ts` | `*.paid.ts` (Basic) |
| Logic gym | `data/gym/patternLogic.ts` | `strategies.ts`, `challenges.ts`, `series.ts` (Premium) |
| Bug Hunt + interview | `data/debug/*.free.ts` | `data/debug/*.paid.ts` (Premium) |

**How it works:**
- `vite.config.ts` writes `dist/content-gates.json` (paid file → plan). `server/index.mjs` answers 403 to anyone without that plan, and marks paid files `private, no-store` so a CDN never caches them.
- The page then shows the paywall.
- **Safety net:** the build **fails** if paid content would end up in a file every visitor downloads.

**Adding content:**
- **New lesson:** add it to `src/data/course.ts` and `src/pages/learn/lessonFiles.ts`.
- **New problem, bug or question:**
  - add the full item to the list's `.paid.ts` file
  - add its public title to the list in the matching `.ts` file (e.g. `PRACTICE` in `data/practice.ts`)
  - keep the order the same in both
- **New Logic gym track:** add `count`, `prefix` and `load` in `data/gym/tracks.ts`, and list the file in `src/content/paidFiles.ts`.

Development (`npm run dev`) does not gate files. Test protection with `npm run build` then `npm start`.

## Going live checklist (audit log, monitoring, password reset, legal)

- **Run `server/supabase/003_audit_log.sql`** in Supabase → SQL Editor, then restart the server. This turns on the admin's **Audit log** page and the database size on **System health**.
- **Password reset emails:** Supabase → Authentication → Emails → SMTP settings: add a custom SMTP (Brevo or Resend, both have free tiers). The built-in Supabase mailer only sends a few emails an hour and only to your own team. Then in Authentication → URL Configuration set **Site URL** to your domain and add `https://YOUR-DOMAIN/reset-password` and `http://localhost:5173/reset-password` to **Redirect URLs**. Set `PUBLIC_URL` on the server.
- **Legal pages** (`/privacy`, `/terms`, `/refund`): fill every `TODO` in `src/data/legal.ts`, and have a lawyer or CA check the text. New accounts must tick "I agree"; the consent and its version are saved in the audit log.
- **Secrets on Render:** set `SESSION_SECRET` (64 random hex characters), `ADMIN_INVITE_CODE`, `PUBLIC_URL`, plus the Supabase keys. Never commit them.
- **Keep the free server AND the free Supabase project awake + get down alerts:** UptimeRobot (free) → HTTP monitor on `https://YOUR-DOMAIN/api/health` every 5 minutes, with an email alert. The health check runs one tiny database query (so Supabase never pauses after 7 idle days) and answers 503 if the database is down.
- **Contact Us (`/contact`) and Delivery Policy (`/shipping`)** pages exist for Razorpay approval: fill `address` and `phone` in `src/data/legal.ts`.
- **Backups:** Admin → System health → **Download backup** (JSON of every table, no passwords). Do it weekly.
- **Errors:** server errors and errors in students' browsers appear on Admin → System health (kept 180 days with the audit log).

## Pay by UPI (admin approves)

1. Run `server/supabase/004_upi_requests.sql` in Supabase → SQL Editor, then restart the server.
2. Admin → **Payment requests** → add your UPI ID and the name students see.
3. A student picks a plan → scans the QR (or taps "Open my UPI app" on a phone) → pays → types the 12-digit **UTR** → "I have paid".
4. You get a red badge (menu + bell) and a banner on the dashboard. Find that UTR and amount in your bank/UPI app, then **Approve** (plan unlocks for 3 months) or **Reject** with a reason the student sees.
5. A UTR can be used only once; one waiting request per student; everything is in Payments, Revenue and the Audit log.

## Demo accounts

- **Demo student:** Admin → Dashboard → "Demo student account" switch shows or hides the button on the login page (needs `005_demo_switch.sql`). Turning it off also logs out anyone using it.
- **Demo admin:** set `DEMO_ADMIN_PASSWORD` on the server. The "Demo admin" button then asks for that password (checked on the server, 15 tries per minute per IP). Without it, the demo admin follows `ENABLE_DEMO_ADMIN` (off in production).
