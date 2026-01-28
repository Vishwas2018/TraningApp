# Training App (Web Only)

This repository contains the initial skeleton for a modern endurance‑training web application.  It is designed around the **Master Context** you provided and supports a web‑only deployment.  The app can ingest workouts via **file imports** from services such as Strava and from exported Apple Health data (GPX/TCX/FIT) and provides coach feedback based on your heart‑rate‑driven training rules.

## Architecture Overview

The project is divided into two major parts:

1. **Frontend (React/Vite/TypeScript)** – provides a responsive user interface with dashboards, workout review pages and adaptive training plan generation.  The UI uses TailwindCSS and shadcn/ui for rapid development and consistent styling.  Charts are rendered with Recharts.
2. **Backend (Supabase)** – stores user profiles, workout data, coach reviews and master context versions.  Supabase Edge Functions (TypeScript) handle file ingestion and run deterministic coaching rules.  Edge Functions can be deployed via `supabase functions deploy`.

### Data flow

1. A user logs in via Supabase Auth.
2. The user uploads one or more files exported from Strava (GPX/TCX/FIT) or from Apple Health.  Alternatively, they can paste a Strava activity URL.  The `importWorkout` function parses the file and inserts a record into the `workouts` table.
3. After import, the `reviewWorkout` function evaluates the workout against the Master Context (target heart‑rate ranges, run–walk structure, etc.).  It stores the result in `coach_reviews` and returns a human‑readable explanation to the frontend.
4. The frontend displays dashboards summarising recent sessions, weekly volume and heart‑rate trends.  A plan generator page uses simple heuristics to create the next session’s warm‑up, main set and cool‑down.

## Frontend

The front–end resides in `frontend/` and is bootstrapped using Vite with React and TypeScript.  To install dependencies and start the development server:

```bash
cd frontend
npm install
npm run dev
```

You will need to create a `.env` file in the root of `frontend` with your Supabase URL and anon key:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Key files

* `src/App.tsx` – top–level layout with routing between pages (Dashboard, Workouts, Plan, Context).
* `src/pages/Dashboard.tsx` – shows daily metrics, weekly volume and heart‑rate charts.
* `src/pages/Import.tsx` – allows users to upload files or paste Strava links.  It calls the Supabase `importWorkout` function.
* `src/pages/Workouts.tsx` – lists imported workouts and shows the coach review for each.
* `src/pages/Plan.tsx` – generates an adaptive plan based on recent workout data and the Master Context.

These pages currently contain placeholder components; you can build upon them to fit your design.

## Supabase Backend

The `supabase/` directory contains SQL migrations and Edge Functions.  You can apply the schema using the Supabase CLI:

```bash
supabase db push
```

### Database schema (`supabase/schema.sql`)

This SQL file defines the core tables:

* `profiles` – stores user metadata (age, height, weight, device, timezone).
* `master_context` – stores versioned master context documents (JSON) and a flag indicating the active version.
* `workouts` – one record per imported workout with high‑level metrics (date, duration, distance, average HR, maximum HR, etc.).
* `hr_samples` – optional table for heart‑rate samples (time/HR pairs) if you want fine‑grained analysis.
* `coach_reviews` – stores the results of the deterministic coaching rules for a given workout.
* `plans` – stores generated training sessions for future days.

### Edge Functions

Two functions are included:

1. **`importWorkout`** – accepts a multipart/form‑data upload containing a GPX/TCX/FIT file or a JSON payload containing a Strava activity URL.  It parses the file and populates the `workouts` table.  Use [@tsmx/gpx-parser](https://www.npmjs.com/package/@tsmx/gpx-parser) or a similar library to parse GPX files.  TCX and FIT files can be parsed with `@fit/[...` libraries; these are commented out so you can decide based on your needs.  The function responds with the newly created workout record.

2. **`reviewWorkout`** – triggered after a new workout is stored.  It loads the active master context, evaluates whether the session met its intended purpose (e.g., zone 2 base run, long run, recovery walk) and records a human‑readable explanation.  The evaluation uses heart‑rate ranges defined in your Master Context and the default run–walk structure.  The result is stored in `coach_reviews` and returned to the caller.

## Coaching Rules

The file `supabase/functions/reviewWorkout/coachRules.ts` contains an example implementation of deterministic rules.  These rules reflect the non‑negotiable constraints defined in your Master Context: average heart‑rate ranges, maximum spike thresholds, and run–walk splits.  Feel free to refine them as you collect more workout data.

## Next Steps

* Implement user authentication flows using Supabase’s `@supabase/auth‑helpers`.  Connect the logged–in user’s ID to the `workouts` and `coach_reviews` tables.
* Expand the plan generator to compute weekly volume increases (no more than 10% per week) and to adjust long‑run duration according to recovery quality.
* Create UI components for uploading multiple files and monitoring import progress.
* Deploy the Edge Functions and Supabase database to your project via `supabase deploy`.

## References

* Strava supports exporting activities as **TCX** and **GPX** files from any activity page.  The TCX format contains heart‑rate, cadence and power data.  To download the TCX version, append `/export_tcx` to the activity URL; to download the GPX version, select **Export GPX** from the activity menu【753987201217107†L61-L98】.
* Apple’s Health app can export all of your health data via **Profile → Export All Health Data**.  The resulting ZIP archive contains a `workout-routes` folder with GPX files for each workout route【284896123358962†L87-L90】 and an `export.xml` file with other metrics【594694934719783†L58-L83】.
* GPX files exported from Apple Health or Strava store waypoints, timestamps and accessory data such as heart rate, cadence and temperature【753987201217107†L84-L95】.