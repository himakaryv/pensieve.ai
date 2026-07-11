'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import type { Task, Category, Priority } from '@/types/task'
import InputBox from '@/components/InputBox'

interface Suggestion {
  id: string
  title: string
  suggested_category: string
  suggested_priority: string
  reason: string
}

export default function PensievePage() {
  const [items, setItems] = useState<Task[]>([])
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const fetchItems = useCallback(async () => {
    const res = await fetch('/api/tasks?category=pensieve')
    const data = await res.json()
    setItems(Array.isArray(data) ? data : [])
  }, [])

  useEffect(() => { fetchItems() }, [fetchItems])

  async function handleInput(text: string) {
    if (text.toLowerCase() === 'process') {
      await processPensieve()
      return
    }
    await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: text, category: 'pensieve', status: 'todo' }),
    })
    await fetchItems()
  }

  async function processPensieve() {
    if (!items.length) return
    setLoading(true)
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'process_pensieve', context: { items } }),
      })
      const data = await res.json()
      setSuggestions(data.suggestions ?? [])
    } finally {
      setLoading(false)
    }
  }

  async function confirmSuggestion(s: Suggestion) {
    await fetch(`/api/tasks/${s.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: s.suggested_category as Category,
        priority: s.suggested_priority as Priority,
      }),
    })
    setSuggestions(prev => prev.filter(x => x.id !== s.id))
    await fetchItems()
  }

  function skipSuggestion(id: string) {
    setSuggestions(prev => prev.filter(s => s.id !== id))
  }

  async function deleteItem(id: string) {
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
    await fetchItems()
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-3 pt-3 pb-1">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium text-zinc-400">Pensieve</h2>
          {items.length > 0 && (
            <button
              onClick={processPensieve}
              disabled={loading}
              className="text-xs text-zinc-500 hover:text-zinc-300 border border-zinc-700 hover:border-zinc-500 px-2 py-1 rounded transition-colors disabled:opacity-40"
            >
              {loading ? 'processing...' : '✦ process'}
            </button>
          )}
        </div>

        {suggestions.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-zinc-500 mb-2">AI suggestions — confirm to move:</p>
            {suggestions.map(s => (
              <div key={s.id} className="mb-2 p-3 bg-zinc-800/60 border border-zinc-700 rounded-lg">
                <p className="text-sm text-zinc-200 mb-1">{s.title}</p>
                <p className="text-xs text-zinc-500 mb-2">
                  → <span className="text-zinc-400">{s.suggested_category.replace('_', ' ')}</span>
                  {' · '}
                  <span className="text-zinc-400">{s.suggested_priority}</span>
                  {s.reason ? ` · ${s.reason}` : ''}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => confirmSuggestion(s)}
                    className="text-xs px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded transition-colors"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => skipSuggestion(s.id)}
                    className="text-xs px-2 py-1 bg-zinc-700 hover:bg-zinc-600 text-zinc-300 rounded transition-colors"
                  >
                    Skip
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {items.length === 0 ? (
          <div className="text-center text-zinc-600 mt-16 text-sm">
            <p className="mb-1">Empty pensieve.</p>
            <p>Type anything below to capture it.</p>
          </div>
        ) : (
          items.map(item => (
            <div key={item.id} className="flex items-start gap-2 py-2 border-b border-zinc-800/50 group">
              <span className="text-sm text-zinc-300 flex-1">{item.title}</span>
              {item.notes && <span className="text-xs text-zinc-600">{item.notes}</span>}
              <button
                onClick={() => deleteItem(item.id)}
                className="text-zinc-700 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all text-xs shrink-0"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>

      <InputBox
        onSubmit={handleInput}
        loading={loading}
        placeholder="dump a thought, or type 'process'..."
      />
    </div>
  )
}
