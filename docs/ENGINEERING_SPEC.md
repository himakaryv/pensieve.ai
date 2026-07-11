# Pensieve — Engineering Spec

## Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 16 (App Router, Turbopack) | File-based routing, API routes, easy Vercel deploy |
| Language | TypeScript | Type safety for Supabase client + component props |
| Styling | Tailwind CSS | Fast prototyping, no CSS file overhead |
| Database | Supabase (Postgres) | Instant REST + realtime, free tier sufficient for V1 |
| AI | Gemini API (google-generativeai) | Lightweight calls, not LangChain |
| Deploy | Vercel | One-command deploy, free tier |

---

## UI Layout

Designed for **1/4 screen split-window** — compact and always visible.

```
┌─────────────────────────────┐
│  TOP BAR                    │  ← score, active task name, timer
├─────────────────────────────┤
│                             │
│  CONTENT AREA               │  ← switches between Command Center /
│  (scrollable)               │    Sheet View / PENSIEVE
│                             │
├─────────────────────────────┤
│  INPUT BOX                  │  ← type to AI or add tasks
└─────────────────────────────┘
```

- Target width: 400–500px (side panel)
- Responsive: works at any width, stacks on mobile
- Tab navigation: Command Center | Sheet | PENSIEVE

---

## Data Model

Single `tasks` table in Supabase:

```sql
create table tasks (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  category     text not null check (category in (
                 'job_pipeline', 'follow_ups', 'career_assets',
                 'personal', 'reading', 'pensieve'
               )),
  priority     text check (priority in ('P0', 'P1', 'P2', 'P3')),
  next_action  text,
  status       text not null default 'todo' check (status in (
                 'todo', 'active', 'done', 'skipped', 'stuck'
               )),
  notes        text,
  link         text,
  -- job_pipeline only (nullable for all other categories)
  company      text,
  role         text,
  referrer     text,
  -- timestamps
  created_at   timestamptz default now(),
  completed_at timestamptz,
  scheduled_for date
);
```

**Column mapping from spreadsheet:**

| Sheet | Maps to |
|---|---|
| TODAY top tasks | status=active + scheduled_for=today |
| PENSIEVE | category=pensieve |
| JOB PIPELINE | category=job_pipeline, uses company/role/referrer |
| FOLLOW UPS | category=follow_ups |
| career assets | category=career_assets |
| Personal | category=personal |
| Reading | category=reading |
| Interviews | out of scope for V1 |

---

## Folder Structure

```
pensieve.ai/
├── app/
│   ├── page.tsx              ← Command Center (default)
│   ├── sheet/page.tsx        ← Sheet View
│   ├── pensieve/page.tsx     ← PENSIEVE Inbox
│   ├── api/
│   │   ├── tasks/route.ts    ← GET, POST, PATCH, DELETE
│   │   └── ai/route.ts       ← Gemini calls
│   └── layout.tsx
├── components/
│   ├── Nav.tsx               ← top nav tabs (Command / Sheet / Pensieve)
│   ├── TopBar.tsx            ← score %, active task, timer
│   ├── TaskCard.tsx          ← task row with Done/Stuck/Skip
│   └── InputBox.tsx          ← bottom text input
├── lib/
│   ├── supabase.ts           ← Supabase client
│   └── gemini.ts             ← Gemini client + prompt templates
├── docs/
│   ├── PRODUCT_ROADMAP.md
│   ├── ENGINEERING_SPEC.md
│   ├── AGENT_BEHAVIOR.md
│   └── DEVLOG.md
└── Chief Of Staff (1).xlsx   ← source of truth for data migration
```

---

## API Routes

### `/api/tasks`
- `GET ?category=&status=` — fetch tasks with filters
- `POST` — create task
- `PATCH /api/tasks/[id]` — update fields
- `DELETE /api/tasks/[id]` — delete task

### `/api/ai`
- `POST` — send context, get AI response
- Body: `{ type: 'next_task' | 'encouragement' | 'process_pensieve', context: {...} }`
- Response: `{ message: string, suggestions?: TaskSuggestion[] }`

---

## Gemini Integration

- Client: `@google/generative-ai` SDK
- Model: `gemini-1.5-flash` (fast, cheap, sufficient for short prompts)
- Called on-demand only — never on every render or on a schedule
- All prompts in `/lib/gemini.ts` as named template functions
- Response length capped in system prompt (max 2 sentences for encouragement, max 5 items for PENSIEVE processing)

---

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
GEMINI_API_KEY=
```

No auth, no server-side session management in V1.

---

## Supabase Setup

Run this SQL in the Supabase SQL editor to create the tasks table:

```sql
create table tasks (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  category     text not null check (category in (
                 'job_pipeline','follow_ups','career_assets',
                 'personal','reading','pensieve'
               )),
  priority     text check (priority in ('P0','P1','P2','P3')),
  next_action  text,
  status       text not null default 'todo' check (status in (
                 'todo','active','done','skipped','stuck'
               )),
  notes        text,
  link         text,
  company      text,
  role         text,
  referrer     text,
  created_at   timestamptz default now(),
  completed_at timestamptz,
  scheduled_for date
);
```

Enable Row Level Security and add a permissive policy (single-user, no auth):

```sql
alter table tasks enable row level security;
create policy "allow all" on tasks for all using (true) with check (true);
```

## Local Dev Setup

```bash
# 1. Fill in .env.local with your Supabase + Gemini keys
# 2. Run the Supabase SQL above
# 3. Start dev server
npm run dev
# Open http://localhost:3000
```

## Deploy to Vercel

```bash
# Push to GitHub, then in Vercel dashboard:
# 1. Import the repo
# 2. Add env vars: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, GEMINI_API_KEY
# 3. Deploy
```
