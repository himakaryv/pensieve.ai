# Pensieve — Agent Behavior Spec

## Principle

The AI is a nudge engine, not an autonomous agent. It suggests; the user confirms. It never creates, moves, or modifies tasks without explicit user action.

---

## V1 Behaviors

### 1. Next Task Selection

**Trigger:** User opens Command Center, or clicks "What's next?"

**Logic:**
1. Fetch all tasks where `status = 'todo'` and `scheduled_for <= today OR scheduled_for IS NULL`
2. Sort by priority: P0 → P1 → P2 → P3
3. Within same priority: shortest `next_action` text first (quick wins)
4. Take top 5
5. Send to Gemini with the list and today's context
6. Gemini returns: the single best task to start + 1-sentence reason

**Gemini prompt template:**
```
You are a focused execution assistant. Here are the user's current tasks sorted by priority:
{task_list}

Pick the single most important task to start right now. Reply with:
- Task: [title]
- Why: [one sentence, max 10 words]
```

**Output displayed:** Task name highlighted in Command Center + brief "why" beneath it.

---

### 2. Encouragement

**Trigger:** User clicks Done or Stuck on a task.

**On Done:**
- Gemini returns a short motivational quote or 1-line acknowledgment
- Example: "One down. Keep the streak going."
- Max 1 sentence.

**On Stuck:**
- Gemini returns a brief reframe or suggestion
- Example: "That's fine — what's the smallest possible next step?"
- Max 2 sentences.

**Gemini prompt template (Done):**
```
The user just completed: "{task_title}". Give them one short encouraging line. No fluff, no emojis, max 10 words.
```

**Gemini prompt template (Stuck):**
```
The user is stuck on: "{task_title}". Give a brief, practical reframe in 1-2 sentences. Be direct, not motivational-poster.
```

---

### 3. PENSIEVE Processing (Collaborative)

**Trigger:** User types "process" in the input box while on the PENSIEVE tab.

**Flow:**
1. System fetches all tasks where `category = 'pensieve'`
2. Sends full list to Gemini
3. Gemini returns suggested `category` + `priority` for each item, with a 1-line reason
4. UI displays each item as a card: "Move to Career Assets as P1 — looks like a job prep task. [Confirm] [Edit] [Skip]"
5. User confirms, edits the suggestion, or skips
6. Confirmed items: `category` and `priority` updated in Supabase
7. Skipped items: remain in PENSIEVE

**Gemini prompt template:**
```
The user has a brain dump inbox. Categorize each item below.

Available categories: job_pipeline, follow_ups, career_assets, personal, reading
Available priorities: P0 (urgent), P1 (important), P2 (someday), P3 (low)

Items:
{pensieve_items}

For each item, return:
- Item: [title]
- Category: [category]
- Priority: [P0/P1/P2/P3]
- Reason: [max 5 words]
```

---

## What Gemini Never Does in V1

- Creates tasks autonomously
- Sends messages or notifications
- Modifies tasks without user confirmation
- Holds a multi-turn conversation
- Analyzes patterns or trends
- Makes decisions about skipping or deleting items

---

## V2 Expansion Points

These are intentionally NOT in V1. Gemini integration points designed for V2:

- **Morning briefing via Telegram:** "Your P0s today: X, Y, Z. Start with X."
- **Pattern detection:** "You've been stuck on job applications 3 days in a row."
- **Proactive check-ins:** Ping via Telegram if no task completed by noon
- **Richer PENSIEVE:** Gemini reads links and summarizes before categorizing

---

## Skip Behavior (Rule-based, No AI)

- **Skip:** Task moves to end of today's queue (`scheduled_for` stays today, bumped in sort order). No AI call.
- **Stuck:** Status set to `stuck`. AI encouragement shown. Task stays visible in Command Center (not removed).
- **Done:** Status set to `done`, `completed_at` = now. Score recalculated. Next task surfaced.

---

## Progress Score

```
score = completed_today / (completed_today + todo_today + stuck_today) * 100
```

Displayed as a percentage in the Top Bar. Updated on every status change. No AI involved.
