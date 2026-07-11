# Pensieve — Product Roadmap

**Last updated:** 2026-06-24

---

## The Problem

The spreadsheet (Chief of Staff.xlsx) works but has no intelligence, no accountability, and no momentum. There are 500+ job applications and 100+ tasks across career, personal, and learning — and no system that tells you what to actually do right now.

The result: decision fatigue, rabbit holes, and days where you open the sheet and close it without doing anything.

---

## Core Insight

**This app is not a replacement for the spreadsheet. It is a powered-up version of it.**

Same data. Same column structure. Same tabs. But with:
- **Focus** — one task at a time, surfaced for you
- **Time** — a timer that holds you accountable with check-ins
- **Intelligence** — AI that helps prioritize and doesn't let you drift
- **Momentum** — live stats and encouragement that make you want to keep going

Not a spreadsheet UI (no bold/italic/fonts/infinite rows). A clean web app with the same data and columns, inline editing, and real-time sync.

---

## V0 (Past) — Manual

- Google Sheets with multiple tabs
- Manual updates, no automation
- Occasional ChatGPT help for prioritization
- Zero accountability, zero momentum

---

## V1 — Web App (Current)

### View 1: NOW (Focus)

The main tab. One screen. Tells you exactly what to do.

**Header bar (always visible across all tabs):**
- Jobs applied: live count from Job Pipeline (status ≠ Interested)
- Interviews: live count from Interviews tab
- Done today: tasks completed today
- Streak: consecutive days with ≥1 task done
- Motivational quote: curated list of ~50, rotates daily (same quote all day)

**Active task block:**
- Large task title
- Category + priority badge
- Next action (one sentence)
- `Start` button → timer begins
- Timer: `MM:SS` → `H:MM:SS` after 1 hour
- `Done` / `Stuck` / `Skip` appear after Start is pressed
- Timer persists across tab switches via localStorage

**Check-in system (timer-based):**
- 30 min: "Still going? That's great. Keep it up." — dismissable
- 60 min: "You've been on this an hour. In flow or time to wrap up?" — dismissable
- 90 min: "90 min on one task. Consider splitting it or marking stuck." — dismissable

**Task queue:**
- Next 4 tasks below active, sorted P0 → P3
- AI suggestion on load: "Based on your P0s, start with X"
- Click any queued task to make it active

**AI encouragement:**
- Done → short 1-line ("One more off the list.")
- Stuck → brief reframe ("What's the smallest next step?")
- Skip → no message (neutral)

---

### View 2: ALL (Sheet)

Full data view. One sub-tab per category. Same columns as the Excel.

| Tab | Columns |
|---|---|
| Job Pipeline | Company, Role, Referrer, Status, Priority, Next Action, Link |
| Follow Ups | Person, Company, Next Action, Status, Notes |
| Interviews | Company, Stage, Date, Next Step, Notes |
| Career Assets | Task, Priority, Next Action, Status, Notes |
| Personal | Task, Priority, Next Action, Status, Notes |
| Reading | Task, Priority, Next Action, Status, Notes |

Interactions:
- Click cell → inline edit → Enter or Tab to save
- `+ Add row` at bottom
- Delete row (hover → trash icon)
- Filter by status or priority (column header dropdown)

---

### View 3: INBOX (Pensieve)

Brain dump. No structure required.

- Text input focused on load, Enter to capture
- Items listed newest first
- `Process` button → AI reads all unprocessed items → shows suggestion cards:
  - Suggested category + priority + reason
  - Confirm / Edit / Skip per item
  - Confirmed items move to their category in Sheet view
- Processed items collapse to faded list at bottom

---

## AI Scope (V1 — Narrow)

**Does:**
- Suggest which task to start from P0/P1 queue (on demand)
- 1-line encouragement on Done / Stuck
- Pensieve processing — suggests category + priority per item
- Surface check-in messages at 30/60/90 min timer thresholds

**Does not:**
- Create or delete tasks autonomously
- Modify anything without user confirmation
- Hold a conversation
- Run on a schedule or in the background

---

## V2 — Telegram Bot

Mobile-first access to the same system without a native app.

- Morning briefing: "Your P0s today: X, Y, Z"
- Done / Stuck / Skip via Telegram commands
- Quick capture to Pensieve via message
- Check-in pings via Telegram

---

## Out of Scope (V1)

- Authentication / multi-user
- Push/browser notifications
- Calendar integration
- Native mobile app
- Charts or analytics dashboards
- Recurring tasks
- Rich text / formatting in cells
- Excel-like features (merge cells, formulas, conditional formatting)
