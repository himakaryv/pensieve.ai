'use client'

import { useEffect, useState, useCallback } from 'react'

type TabKey = 'job_pipeline' | 'follow_ups' | 'interviews' | 'career_assets' | 'personal' | 'reading'

interface ColDef {
  key: string
  label: string
  width?: string
}

const TABS: { key: TabKey; label: string }[] = [
  { key: 'job_pipeline',  label: 'Job Pipeline' },
  { key: 'follow_ups',    label: 'Follow Ups' },
  { key: 'interviews',    label: 'Interviews' },
  { key: 'career_assets', label: 'Career Assets' },
  { key: 'personal',      label: 'Personal' },
  { key: 'reading',       label: 'Reading' },
]

const COLS: Record<TabKey, ColDef[]> = {
  job_pipeline: [
    { key: 'company',     label: 'Company' },
    { key: 'role',        label: 'Role' },
    { key: 'referrer',    label: 'Referrer' },
    { key: 'status',      label: 'Status' },
    { key: 'priority',    label: 'Priority', width: '70px' },
    { key: 'next_action', label: 'Next Action' },
    { key: 'link',        label: 'Link' },
  ],
  follow_ups: [
    { key: 'person',      label: 'Person' },
    { key: 'company',     label: 'Company' },
    { key: 'next_action', label: 'Next Action' },
    { key: 'status',      label: 'Status' },
    { key: 'notes',       label: 'Notes' },
  ],
  interviews: [
    { key: 'company',        label: 'Company' },
    { key: 'stage',          label: 'Stage' },
    { key: 'interview_date', label: 'Date' },
    { key: 'next_action',    label: 'Next Step' },
    { key: 'notes',          label: 'Notes' },
  ],
  career_assets: [
    { key: 'title',       label: 'Task' },
    { key: 'priority',    label: 'Priority', width: '70px' },
    { key: 'next_action', label: 'Next Action' },
    { key: 'status',      label: 'Status' },
    { key: 'notes',       label: 'Notes' },
  ],
  personal: [
    { key: 'title',       label: 'Task' },
    { key: 'priority',    label: 'Priority', width: '70px' },
    { key: 'next_action', label: 'Next Action' },
    { key: 'status',      label: 'Status' },
    { key: 'notes',       label: 'Notes' },
  ],
  reading: [
    { key: 'title',       label: 'Topic' },
    { key: 'priority',    label: 'Priority', width: '70px' },
    { key: 'next_action', label: 'Next Action' },
    { key: 'status',      label: 'Status' },
    { key: 'notes',       label: 'Notes' },
  ],
}

const NEW_ROW_DEFAULTS: Record<TabKey, Record<string, string>> = {
  job_pipeline:  { title: 'New company', status: 'Interested', priority: 'P2' },
  follow_ups:    { title: 'New person',  status: 'Current' },
  interviews:    { title: 'New company', status: 'Active' },
  career_assets: { title: 'New task',    status: 'Not Started', priority: 'P2' },
  personal:      { title: 'New task',    status: 'Not Started', priority: 'P2' },
  reading:       { title: 'New topic',   status: 'Not Started', priority: 'P2' },
}

// For job_pipeline the "title" is derived — store company as title
function buildTitle(tab: TabKey, row: Record<string, string>): string {
  if (tab === 'job_pipeline') return `${row.role || '?'} at ${row.company || '?'}`
  if (tab === 'follow_ups') return row.person || 'New person'
  if (tab === 'interviews') return row.company || 'New company'
  return row.title || 'New item'
}

export default function SheetView() {
  const [activeTab, setActiveTab] = useState<TabKey>('job_pipeline')
  const [tasks, setTasks] = useState<Record<string, unknown>[]>([])
  const [editing, setEditing] = useState<{ id: string; col: string } | null>(null)
  const [editVal, setEditVal] = useState('')

  const fetchTasks = useCallback(async () => {
    const res = await fetch(`/api/tasks?category=${activeTab}`)
    const data = await res.json()
    setTasks(Array.isArray(data) ? data : [])
  }, [activeTab])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  async function saveEdit(id: string, col: string, val: string) {
    await fetch(`/api/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [col]: val || null }),
    })
    setEditing(null)
    await fetchTasks()
  }

  async function addRow() {
    const defaults = NEW_ROW_DEFAULTS[activeTab]
    await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...defaults, category: activeTab }),
    })
    await fetchTasks()
  }

  async function deleteRow(id: string) {
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
    await fetchTasks()
  }

  const cols = COLS[activeTab]

  return (
    <div className="flex flex-col h-full">
      {/* Sub-tabs */}
      <div className="flex overflow-x-auto border-b border-zinc-800 bg-zinc-950 shrink-0 scrollbar-none">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`px-3 py-2 text-xs whitespace-nowrap transition-colors shrink-0 ${
              activeTab === t.key
                ? 'text-zinc-100 border-b-2 border-emerald-500'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm border-collapse">
          <thead className="sticky top-0 bg-zinc-900 z-10">
            <tr>
              {cols.map(col => (
                <th
                  key={col.key}
                  style={col.width ? { minWidth: col.width } : undefined}
                  className="px-3 py-2.5 text-left text-xs text-zinc-500 font-medium whitespace-nowrap border-b border-zinc-800"
                >
                  {col.label}
                </th>
              ))}
              <th className="w-8 border-b border-zinc-800" />
            </tr>
          </thead>
          <tbody>
            {tasks.length === 0 && (
              <tr>
                <td colSpan={cols.length + 1} className="px-3 py-8 text-center text-zinc-600 text-sm">
                  No rows yet. Click + add row below.
                </td>
              </tr>
            )}
            {tasks.map(task => (
              <tr key={task.id as string} className="border-b border-zinc-800/40 hover:bg-zinc-900/40 group">
                {cols.map(col => {
                  const val = (task[col.key] as string) ?? ''
                  const isActive = editing?.id === task.id && editing?.col === col.key
                  return (
                    <td
                      key={col.key}
                      className="px-3 py-2 text-zinc-300 cursor-text align-top"
                      onClick={() => { setEditing({ id: task.id as string, col: col.key }); setEditVal(val) }}
                    >
                      {isActive ? (
                        <input
                          autoFocus
                          value={editVal}
                          onChange={e => setEditVal(e.target.value)}
                          onBlur={() => saveEdit(task.id as string, col.key, editVal)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') saveEdit(task.id as string, col.key, editVal)
                            if (e.key === 'Escape') setEditing(null)
                          }}
                          className="bg-zinc-800 text-zinc-100 text-sm rounded px-2 py-0.5 w-full border border-zinc-500 focus:outline-none min-w-[100px]"
                        />
                      ) : (
                        <span className={val ? 'text-zinc-300' : 'text-zinc-700'}>
                          {col.key === 'link' && val ? (
                            <a href={val} target="_blank" rel="noopener noreferrer"
                               className="text-blue-400 hover:underline truncate block max-w-[160px]"
                               onClick={e => e.stopPropagation()}>
                              {val}
                            </a>
                          ) : (
                            val || '—'
                          )}
                        </span>
                      )}
                    </td>
                  )
                })}
                <td className="px-2 py-2 align-top">
                  <button
                    onClick={() => deleteRow(task.id as string)}
                    className="text-zinc-700 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button onClick={addRow} className="mx-3 my-3 text-sm text-zinc-600 hover:text-zinc-400 transition-colors">
          + add row
        </button>
      </div>
    </div>
  )
}
