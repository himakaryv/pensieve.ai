#!/usr/bin/env python3
"""
Import Chief Of Staff Excel data into Supabase tasks table.
Run AFTER executing scripts/migration.sql in Supabase SQL editor.
"""

import os, sys, json
import openpyxl
import urllib.request
import urllib.error

# Load env vars from .env.local
env = {}
env_path = os.path.join(os.path.dirname(__file__), '..', '.env.local')
with open(env_path) as f:
    for line in f:
        line = line.strip()
        if '=' in line and not line.startswith('#'):
            k, v = line.split('=', 1)
            env[k.strip()] = v.strip()

SUPABASE_URL = env['NEXT_PUBLIC_SUPABASE_URL']
SUPABASE_KEY = env['NEXT_PUBLIC_SUPABASE_ANON_KEY']
EXCEL_PATH   = os.path.join(os.path.dirname(__file__), '..', 'Chief Of Staff (1).xlsx')

def supabase_insert(rows: list[dict]) -> None:
    if not rows:
        return
    payload = json.dumps(rows).encode()
    req = urllib.request.Request(
        f"{SUPABASE_URL}/rest/v1/tasks",
        data=payload,
        headers={
            'apikey': SUPABASE_KEY,
            'Authorization': f'Bearer {SUPABASE_KEY}',
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal',
        },
        method='POST'
    )
    try:
        urllib.request.urlopen(req)
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        print(f"  ERROR {e.code}: {body}")
        sys.exit(1)

def rows_from_sheet(ws, header_row=1):
    headers = [c.value for c in ws[header_row]]
    result = []
    for row in ws.iter_rows(min_row=header_row+1, values_only=True):
        if not any(v for v in row):
            continue
        result.append(dict(zip(headers, row)))
    return result, headers

def clean(v):
    if v is None: return None
    s = str(v).strip()
    return s if s else None

wb = openpyxl.load_workbook(EXCEL_PATH)

records = []

# ── JOB PIPELINE ──────────────────────────────────────────────────────────────
print("Reading Job Pipeline...")
ws = wb['JOB PIPELINE']
rows, _ = rows_from_sheet(ws)
for r in rows:
    company = clean(r.get('Company'))
    role    = clean(r.get('Role'))
    if not company and not role:
        continue
    records.append({
        'title':       f"{role or '?'} at {company or '?'}",
        'category':    'job_pipeline',
        'company':     company,
        'role':        role,
        'referrer':    clean(r.get('Referrer')),
        'status':      clean(r.get('Status')) or 'Interested',
        'priority':    clean(r.get('Priority')),
        'next_action': clean(r.get('Next Action')),
        'link':        clean(r.get('Link')),
    })
print(f"  {len([x for x in records if x['category']=='job_pipeline'])} rows")

# ── FOLLOW UPS ────────────────────────────────────────────────────────────────
print("Reading Follow Ups...")
ws = wb['FOLLOW UPS']
rows, _ = rows_from_sheet(ws)
before = len(records)
for r in rows:
    person = clean(r.get('Person'))
    if not person:
        continue
    records.append({
        'title':       person,
        'category':    'follow_ups',
        'person':      person,
        'company':     clean(r.get('Company')),
        'next_action': clean(r.get('Next Action')),
        'status':      clean(r.get('Status')) or 'Current',
        'notes':       clean(r.get('Notes')),
    })
print(f"  {len(records)-before} rows")

# ── INTERVIEWS ────────────────────────────────────────────────────────────────
print("Reading Interviews...")
ws = wb['INTERVIEWS']
rows, _ = rows_from_sheet(ws)
before = len(records)
for r in rows:
    company = clean(r.get('Company'))
    if not company:
        continue
    records.append({
        'title':          company,
        'category':       'interviews',
        'company':        company,
        'stage':          clean(r.get('Stage')),
        'interview_date': clean(r.get('Date')),
        'next_action':    clean(r.get('Next Step')),
        'notes':          clean(r.get('Notes')),
        'status':         'Active',
    })
print(f"  {len(records)-before} rows")

# ── CAREER ASSETS ─────────────────────────────────────────────────────────────
print("Reading Career Assets...")
ws = wb['career assets']
rows, _ = rows_from_sheet(ws)
before = len(records)
for r in rows:
    title = clean(r.get('Task'))
    if not title:
        continue
    records.append({
        'title':       title,
        'category':    'career_assets',
        'priority':    clean(r.get('Priority')),
        'next_action': clean(r.get('Next Action')),
        'status':      clean(r.get('Status')) or 'todo',
        'notes':       clean(r.get('Notes')),
    })
print(f"  {len(records)-before} rows")

# ── PERSONAL ──────────────────────────────────────────────────────────────────
print("Reading Personal...")
ws = wb['Personal']
rows, _ = rows_from_sheet(ws)
before = len(records)
for r in rows:
    title = clean(r.get('Task'))
    if not title:
        continue
    records.append({
        'title':       title,
        'category':    'personal',
        'priority':    clean(r.get('Priority')),
        'next_action': clean(r.get('Next Action')),
        'status':      clean(r.get('Status')) or 'todo',
        'notes':       clean(r.get('Notes')),
    })
print(f"  {len(records)-before} rows")

# ── READING ───────────────────────────────────────────────────────────────────
print("Reading Reading...")
ws = wb['Reading']
rows, _ = rows_from_sheet(ws)
before = len(records)
for r in rows:
    title = clean(r.get('RAG Architecture') or list(r.values())[0])
    # Header row has first column as a topic name — use generic key
    # Re-read with positional access
    break

# Reading sheet: columns are Task(col0), Priority, Next Action, Status, Notes
for row in ws.iter_rows(min_row=2, values_only=True):
    if not any(v for v in row):
        continue
    title, priority, next_action, status, notes = (row + (None,)*5)[:5]
    title = clean(title)
    if not title:
        continue
    records.append({
        'title':       title,
        'category':    'reading',
        'priority':    clean(priority),
        'next_action': clean(next_action),
        'status':      clean(status) or 'Not Started',
        'notes':       clean(notes),
    })
print(f"  {len([x for x in records if x['category']=='reading'])} rows")

# ── PENSIEVE ──────────────────────────────────────────────────────────────────
print("Reading Pensieve...")
ws = wb['PENSIEVE']
rows, _ = rows_from_sheet(ws)
before = len(records)
for r in rows:
    title = clean(r.get('Item'))
    if not title:
        continue
    records.append({
        'title':     title,
        'category':  'pensieve',
        'link':      clean(r.get('Link')),
        'notes':     clean(r.get('Notes')),
        'processed': bool(r.get('Processed')),
        'status':    'todo',
    })
print(f"  {len(records)-before} rows")

# ── NORMALIZE: all rows must have identical keys for PostgREST batch insert ───
ALL_KEYS = [
    'title', 'category', 'priority', 'status', 'next_action', 'notes', 'link',
    'company', 'role', 'referrer', 'person', 'stage', 'interview_date', 'processed',
]
normalized = []
for r in records:
    row = {k: r.get(k, None) for k in ALL_KEYS}
    normalized.append(row)

# ── INSERT ────────────────────────────────────────────────────────────────────
print(f"\nTotal rows to insert: {len(normalized)}")
print("Inserting in batches of 50...")

batch_size = 50
for i in range(0, len(normalized), batch_size):
    batch = normalized[i:i+batch_size]
    supabase_insert(batch)
    print(f"  Inserted {min(i+batch_size, len(normalized))}/{len(normalized)}")

print("\nDone! All Excel data imported into Supabase.")
