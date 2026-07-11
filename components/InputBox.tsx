'use client'

import { useState, KeyboardEvent, useRef } from 'react'

interface InputBoxProps {
  onSubmit: (text: string) => void
  placeholder?: string
  loading?: boolean
}

export default function InputBox({ onSubmit, placeholder = 'Type a task, or ask AI…', loading }: InputBoxProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  function submit() {
    if (!value.trim() || loading) return
    onSubmit(value.trim())
    setValue('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  function handleKey(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setValue(e.target.value)
    // auto-grow
    e.target.style.height = 'auto'
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`
  }

  return (
    <div className="border-t border-zinc-800 px-4 py-3 bg-zinc-950">
      <div className="flex items-end gap-2 bg-zinc-900 border border-zinc-700 rounded-2xl px-4 py-3 focus-within:border-zinc-500 transition-colors">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKey}
          placeholder={loading ? 'Thinking…' : placeholder}
          disabled={loading}
          className="flex-1 bg-transparent text-zinc-200 text-base resize-none focus:outline-none placeholder-zinc-600 disabled:opacity-50 leading-relaxed"
          style={{ minHeight: '1.5rem', maxHeight: '120px' }}
        />
        <button
          onClick={submit}
          disabled={!value.trim() || loading}
          className="shrink-0 w-8 h-8 flex items-center justify-center rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-700 disabled:text-zinc-500 text-white transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
      <p className="text-xs text-zinc-700 mt-1.5 px-1">Enter to send · Shift+Enter for new line</p>
    </div>
  )
}
