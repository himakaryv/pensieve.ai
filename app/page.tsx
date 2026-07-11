'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import type { Task } from '@/types/task'
import TaskCard from '@/components/TaskCard'
import TopBar from '@/components/TopBar'
import InputBox from '@/components/InputBox'

const PRIORITY_ORDER: Record<string, number> = { P0: 0, P1: 1, P2: 2, P3: 3 }

function localDate() {
  return new Date().toLocaleDateString('en-CA')
}

function calcScore(tasks: Task[]) {
  const relevant = tasks.filter(t => ['done', 'todo', 'stuck', 'active'].includes(t.status))
  const done = relevant.filter(t => t.status === 'done').length
  if (relevant.length === 0) return 0
  return Math.round((done / relevant.length) * 100)
}

export default function CommandCenter() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [aiMsg, setAiMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const visibleTasks = tasks
    .filter(t => ['todo', 'active', 'stuck'].includes(t.status))
    .sort((a, b) => (PRIORITY_ORDER[a.priority ?? 'P3'] ?? 3) - (PRIORITY_ORDER[b.priority ?? 'P3'] ?? 3))
    .slice(0, 5)

  const activeTask = tasks.find(t => t.id === activeId) ?? null
  const score = calcScore(tasks)

  const fetchTasks = useCallback(async () => {
    try {
      const res = await fetch('/api/tasks?focus=1', {
        headers: { 'x-local-date': localDate() },
      })
      if (!res.ok) {
        const data = await res.json()
        setError(`DB error: ${data.error ?? res.statusText}`)
        return
      }
      const data = await res.json()
      setTasks(Array.isArray(data) ? data : [])
      setError(null)
    } catch {
      setError('Cannot reach server. Check your connection.')
    }
  }, [])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  useEffect(() => {
    if (activeId) {
      setElapsed(0)
      timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [activeId])

  async function patch(id: string, updates: Partial<Task>) {
    const res = await fetch(`/api/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    })
    if (!res.ok) {
      const data = await res.json()
      setError(`Update failed: ${data.error ?? res.statusText}`)
      return
    }
    await fetchTasks()
  }

  async function askAI(type: string, context: object) {
    setLoading(true)
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, context }),
      })
      return await res.json()
    } finally {
      setLoading(false)
    }
  }

  async function handleDone(task: Task) {
    await patch(task.id, { status: 'done', completed_at: new Date().toISOString() })
    setActiveId(null)
    const data = await askAI('encouragement', { taskTitle: task.title, outcome: 'done' })
    if (data?.message) setAiMsg(data.message)
  }

  async function handleStuck(task: Task) {
    await patch(task.id, { status: 'stuck' })
    setActiveId(null)
    const data = await askAI('encouragement', { taskTitle: task.title, outcome: 'stuck' })
    if (data?.message) setAiMsg(data.message)
  }

  async function handleSkip(task: Task) {
    await patch(task.id, { scheduled_for: localDate() })
    setActiveId(null)
  }

  async function handleWhatsNext() {
    const eligible = visibleTasks.filter(t => t.status === 'todo')
    if (!eligible.length) return
    const data = await askAI('next_task', { tasks: eligible })
    if (data?.task) {
      setAiMsg(`${data.task} — ${data.why}`)
      const match = eligible.find(t => t.title === data.task)
      if (match) setActiveId(match.id)
    }
  }

  async function handleInput(text: string) {
    const lower = text.toLowerCase()
    if (lower === "what's next" || lower === 'next') {
      await handleWhatsNext()
      return
    }
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: text,
        category: 'personal',
        status: 'todo',
        priority: 'P2',
        scheduled_for: localDate(),
      }),
    })
    if (!res.ok) {
      const data = await res.json()
      setError(`Could not save task: ${data.error ?? res.statusText}`)
      return
    }
    setError(null)
    await fetchTasks()
  }

  return (
    <div className="flex flex-col h-full">
      <TopBar score={score} activeTask={activeTask?.title ?? null} elapsed={elapsed} />

      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-2">
        {error && (
          <div className="mb-3 px-4 py-3 bg-red-900/40 border border-red-700/60 rounded-xl text-sm text-red-300 flex items-start gap-2">
            <span className="shrink-0">⚠</span>
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ml-auto text-red-500 hover:text-red-300 shrink-0">✕</button>
          </div>
        )}

        {aiMsg && (
          <div className="mb-3 px-4 py-3 bg-zinc-800/60 border border-zinc-700 rounded-xl text-base text-zinc-300 italic flex items-start gap-2">
            <span className="text-emerald-400 shrink-0">✦</span>
            <span className="flex-1">{aiMsg}</span>
            <button onClick={() => setAiMsg(null)} className="ml-auto text-zinc-600 hover:text-zinc-400 shrink-0 text-sm">✕</button>
          </div>
        )}

        <div className="mb-3">
          <p className="text-xs text-zinc-600 uppercase tracking-widest font-medium mb-3">Today&apos;s focus</p>
          {visibleTasks.length === 0 ? (
            <div className="text-zinc-600 text-base py-4">
              <p>No tasks queued. Add one below or browse the Sheet.</p>
            </div>
          ) : (
            visibleTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                isActive={task.id === activeId}
                onActivate={() => setActiveId(task.id === activeId ? null : task.id)}
                onDone={() => handleDone(task)}
                onStuck={() => handleStuck(task)}
                onSkip={() => handleSkip(task)}
              />
            ))
          )}
        </div>

        <button
          onClick={handleWhatsNext}
          disabled={loading || visibleTasks.length === 0}
          className="w-full text-sm py-2.5 rounded-xl border border-zinc-700 text-zinc-500 hover:text-zinc-200 hover:border-zinc-500 transition-colors disabled:opacity-30"
        >
          {loading ? 'thinking...' : "✦ what's next?"}
        </button>
      </div>

      <InputBox onSubmit={handleInput} loading={loading} placeholder="Add a task, or type 'next'…" />
    </div>
  )
}
