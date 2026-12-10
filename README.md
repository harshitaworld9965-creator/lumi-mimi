# Lumi & Mimi

A gentle self-care app: energy-based routines, mood, sleep in chunks, soft streaks and milestones that only go up.

## Run it

```bash
npm install
npm run dev
```

Without a `.env` it works and saves on the device only.

## Turn on Supabase sync

1. Make a new Supabase project.
2. Open SQL Editor → New query, paste everything in `supabase/schema.sql`, and run it.
3. Copy `.env.example` to `.env` and fill in your project URL and anon key (Project Settings → API).
4. Restart `npm run dev`. You'll see a sign-in screen. Create an account, then sign in.
5. Optional: to skip the confirmation email, turn off Authentication → Providers → Email → "Confirm email".

The first time you sign in, your routine is copied up to Supabase. After that, every device you sign in on shares the same data.

## Deploy on Vercel

Import the repo, then add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under Settings → Environment Variables. The defaults (Vite, `npm run build`, `dist`) work as they are.

## Where things live

| File | What it does |
| --- | --- |
| `src/data/defaultRoutine.js` | Starting routine, moods and cheer words |
| `src/lib/store.jsx` | All saving and syncing (device + Supabase) |
| `src/screens/Today.jsx` | Home screen: energy card and the four cards |
| `src/screens/SelfCareSheet.jsx` | Search, 3 suggestions, full list |
| `src/screens/MoodSheet.jsx` / `SleepSheet.jsx` | Mood faces and sleep chunks |
| `src/screens/Calendar.jsx` | Month view, day details, sleep strip |
| `src/screens/Milestones.jsx` | "5 of 7 days", all-time totals, charts |
| `src/screens/Routine.jsx` | Add, move, remove routine items |
| `public/characters/` | The 10 Lumi and Mimi drawings |
