# Concert Cost Tracker

A small web app where you log concerts you went to, what you spent, and how
fun the show was. The dashboard turns that into stat cards and charts so you
can see which concerts were truly worth the money.

Built with **Next.js**, **React**, **Tailwind CSS**, **daisyUI**, **Recharts**, and **Supabase**.

---

## Quick start

```bash
npm install
npm run dev
```

Then open http://localhost:3000 in your browser.

> The dev server prints the URL when it starts. If port 3000 is busy, Next.js
> will pick the next free port — read the terminal output.

---

## Environment variables

The app reads two values from `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_xxx
```

These are public values that are safe to ship in browser code. **Never** put
the Supabase `service_role` key or any secret key in a `NEXT_PUBLIC_` variable.

To find them:

1. Open [Supabase](https://supabase.com/dashboard) and pick the **ConcertCosts**
   project.
2. Click **Connect** at the top, or go to **Settings → API Keys**.
3. Copy the **Project URL** into `NEXT_PUBLIC_SUPABASE_URL`.
4. Copy the **publishable** key (starts with `sb_publishable_…`) into
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`. If your project only shows an older
   `anon public` key (a long JWT), use that instead.

After editing `.env.local`, stop the dev server (Ctrl+C) and run `npm run dev`
again so Next.js picks up the new values.

A starter template is in `.env.local.example`.

---

## What's in this app

- **Login screen** — sign up, sign in, sign out (Supabase Auth, email + password).
- **Dashboard** — stat cards (total concerts, total spent, averages, best value,
  most expensive, highest fun rating) plus four Recharts charts.
- **Add Concert** — friendly form with concert details, eight cost fields,
  and a 1–10 fun rating. Total cost updates live as you type.
- **My Concerts** — cards listing each show with total cost, cost per hour,
  Fun Points per $100, fun rating, top cost categories, and notes.
- **Theme selector** — pick any daisyUI theme; your choice is saved in
  `localStorage`.

## Calculations

- **Total Cost** = sum of `ticket_cost`, `ticket_fees`, `parking_cost`,
  `food_drink_cost`, `merchandise_cost`, `lodging_cost`, `travel_cost`, `other_cost`.
- **Cost per Hour** = Total Cost ÷ `hours_at_event`.
- **Fun Points per $100** = (`fun_rating` ÷ Total Cost) × 100. Bigger is better.

## Database

Schema and Row Level Security policies live in Supabase. The app uses one table
named `concerts`. RLS is on, and policies only let users read or insert rows
where `user_id = auth.uid()`.

## What's not in this version yet

- Editing concerts
- Deleting concerts
- Any deployment config

Localhost only for now.
