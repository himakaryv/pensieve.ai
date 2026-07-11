# Pensieve — Dev Log

---

## 2026-06-22 — Project Kickoff

**Status:** Foundation documents created. No code written yet.

**What Pensieve is:** A personal execution system replacing a manual Google Sheets workflow (V0). V1 is a compact web app (1/4 screen side panel). V2 is a Telegram bot.

**Core decisions made:**

| Decision | Choice | Reason |
|---|---|---|
| Database schema | Single `tasks` table + nullable job fields | Simpler than multiple tables for V1 |
| UI target | 400–500px wide, split-window | Always visible beside other apps |
| AI integration | Gemini from day 1, 3 lightweight jobs only | Retrofitting AI later breaks architecture |
| AI autonomy | Zero — all actions require user confirmation | Trust must be earned, not assumed |
| PENSIEVE | Collaborative inbox, not auto-processed | User controls what moves and where |
| Auth | None in V1 | Single-user tool, keep it fast to build |
| V2 target | Telegram bot + better UI | Mobile access without a native app |

**What's next:** Scaffold Next.js app, connect Supabase, build Command Center.

---

## 2026-06-22 — V1 Scaffold Complete

**Status:** Full app built, TypeScript compiles clean. Awaiting real Supabase + Gemini keys to run.

**What was built:**
- Next.js 16 app with App Router + Tailwind + TypeScript
- `/` — Command Center: top 5 tasks, active task, timer, Done/Stuck/Skip, AI encouragement
- `/sheet` — Sheet View: inline editable table, category tabs, add/delete rows
- `/pensieve` — Inbox: quick capture, "process" trigger for AI categorization
- `/api/tasks` — CRUD (GET with filters, POST, PATCH, DELETE)
- `/api/ai` — Gemini route: next_task, encouragement, process_pensieve
- `lib/supabase.ts` — Supabase client + helpers
- `lib/gemini.ts` — Gemini client with 3 prompt templates
- `types/task.ts` — shared Task type + enums

**To start using:**
1. Create Supabase project → run SQL from ENGINEERING_SPEC.md
2. Get Gemini API key from aistudio.google.com
3. Fill `.env.local`
4. `npm run dev`

## 2026-06-24 — Product Pivot + Bugs Found

**Status:** App running at localhost:3000. Supabase connected. First real usage session.

**Bugs found and fixed:**
- Supabase URL in .env.local had `/rest/v1/` appended — client adds this itself, was doubling the path. Fixed: removed suffix.
- RLS policy missing on tasks table → all writes rejected silently. Fixed: added permissive policy.
- `today=1` filter was returning pensieve items in Command Center. Fix pending.
- Timer was purely cosmetic (no check-ins, no persistence). Fix pending.

**UI changes applied:**
- Font bumped to `text-base`, cards rounded to `rounded-2xl`
- Input redesigned: growing textarea + send button (ChatGPT-style)
- TopBar: bigger text, score gets green pill badge
- Layout: max-width 2xl centered

**Product pivot (key decisions):**
- Original V1 was too simplified — felt like a dumbed-down version of the Excel
- Revised: app is a powered-up version of the spreadsheet, not a replacement
- "Replicate Excel" means: same column structure and data per tab — NOT Excel UI features (no bold/italic/formatting)
- Focus View renamed to "NOW" — the main tab telling you what to do this second
- Timer needs: 30/60/90 min check-ins, localStorage persistence across tab switches
- Header bar added: live stats (jobs applied, interviews, done today, streak + daily quote)
- Motivational quotes: curated list of ~50, rotates daily, NOT AI-generated
- Pensieve process: confirm/skip per item, not batch
- Implementation priority: data import → Sheet View → Focus View → Header stats → AI

**Next up:**
1. Import Excel data into Supabase (all sheets, all rows)
2. Fix Sheet View columns to match Excel exactly (per-tab column definitions)
3. Fix timer with check-ins + localStorage
4. Fix pensieve→command-center bleed bug
5. Add header stats bar

## 2026-06-24 — Vision + Instructions established

- Created `docs/VISION.md` — app motto ("The next thing, always"), 2-paragraph vision, 7 ADHD design principles
- Updated `CLAUDE.md` with full project instructions, schema, rules, devlog requirement
- Grounded design in ADHD research: external accountability, body doubling, task initiation difficulty, time blindness
- Key principle: the system follows up with the user, not the other way around

**Bugs queued to fix next:**
1. Duplicates in DB — need DELETE + re-import
2. Sheet editing reorders rows (optimistic updates fix)
3. TODAY logic wrong — should be date-based not category-based
4. No "Add to Today" button in Sheet View
5. No delete in Focus View
6. Timer needs explicit Start + localStorage persistence
7. Proactive AI briefing on app open

<!-- Add new entries below, newest first -->
