@AGENTS.md

# Pensieve — Instructions for Claude

Read this file before doing anything. It tells you what this project is, how to work on it, and what rules to follow.

---

## What This Project Is

Pensieve is a personal execution system for someone with ADHD who is actively job searching. It replaces a Google Sheets "Chief of Staff" spreadsheet. The app has two goals:
1. Show the user exactly what to do right now (Focus View)
2. Store and organize all their tasks, job applications, and follow-ups (Sheet View)

Read `docs/VISION.md` for the product philosophy. Read `docs/PRODUCT_ROADMAP.md` for the full feature spec. Read `docs/AGENT_BEHAVIOR.md` for how the AI should behave.

---

## Project State

- **Framework:** Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Database:** Supabase (Postgres) — single `tasks` table
- **AI:** Gemini 1.5 Flash via `@google/generative-ai`
- **Deploy target:** Vercel
- **Dev:** `npm run dev` → localhost:3000

Key files:
- `app/page.tsx` — Focus View ("NOW" tab)
- `app/sheet/page.tsx` — Sheet View ("ALL" tab)
- `app/pensieve/page.tsx` — Pensieve inbox ("INBOX" tab)
- `app/api/tasks/route.ts` — tasks CRUD
- `app/api/ai/route.ts` — Gemini calls
- `lib/gemini.ts` — Gemini prompt templates
- `lib/supabase.ts` — Supabase client helpers
- `types/task.ts` — Task type definition
- `scripts/import_excel.py` — Excel → Supabase import
- `scripts/migration.sql` — Supabase schema

---

## Database Schema

```sql
tasks (
  id uuid, title text, category text, priority text,
  status text, next_action text, notes text, link text,
  company text, role text, referrer text,  -- job_pipeline
  person text,                              -- follow_ups
  stage text, interview_date text,          -- interviews
  processed boolean,                        -- pensieve
  created_at timestamptz, completed_at timestamptz,
  scheduled_for date
)
```

No check constraints on status, category, or priority (dropped to allow Excel values).

Categories: `job_pipeline`, `follow_ups`, `interviews`, `career_assets`, `personal`, `reading`, `pensieve`

---

## Rules for Building

### ADHD-first design
- Never show more than 5 tasks at once in Focus View
- Always suggest the next action — never leave the user with a blank state
- Check-ins are soft, dismissable overlays — never blocking
- Encouragement is 1-2 sentences max, never preachy
- No punishing UI (no broken streaks, no shame)

### Code rules
- No auth — single user, no login
- No LangChain, no vector DB, no agent frameworks
- Gemini is called on-demand only, never on a schedule or every render
- All Gemini actions require user confirmation before modifying data
- Use optimistic updates in the UI — don't wait for DB to re-render

### Devlog rule
**Every session that changes something must add an entry to `docs/DEVLOG.md`.** Format:
```
## YYYY-MM-DD — Short description
- What changed
- Why
- What's next
```

---

## How to Run Locally

```bash
npm run dev          # start dev server → localhost:3000
```

Env vars needed in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://[project].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[anon key]
GEMINI_API_KEY=[gemini key]
```

## How to Re-import Excel Data

Only do this if data is corrupted or needs a full reset:
```bash
# 1. In Supabase SQL editor:
DELETE FROM tasks;

# 2. Then:
python3 scripts/import_excel.py
```

---

## Current Known Issues / Next Up

Check `docs/DEVLOG.md` for the latest state. The most recent entry will say what's in progress and what's next.

---

## What NOT to Build

- Authentication
- Teams or multi-user
- Push/browser notifications (V2 = Telegram)
- Native mobile app
- Charts or analytics
- Recurring tasks
- Excel-like cell formatting (bold, colors, formulas)
- Anything that requires the user to set it up before using it
