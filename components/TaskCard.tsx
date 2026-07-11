'use client'

import type { Task } from '@/types/task'

const priorityColor: Record<string, string> = {
  P0: 'bg-red-500/15 text-red-400 border-red-500/20',
  P1: 'bg-orange-500/15 text-orange-400 border-orange-500/20',
  P2: 'bg-yellow-500/15 text-yellow-500 border-yellow-500/20',
  P3: 'bg-zinc-700/40 text-zinc-500 border-zinc-700',
}

const cardBorder: Record<string, string> = {
  stuck: 'border-orange-500/40 bg-orange-500/5',
  active: 'border-emerald-500/40 bg-emerald-500/5',
  todo: 'border-zinc-800',
}

interface TaskCardProps {
  task: Task
  isActive: boolean
  onDone: () => void
  onStuck: () => void
  onSkip: () => void
  onActivate: () => void
}

export default function TaskCard({ task, isActive, onDone, onStuck, onSkip, onActivate }: TaskCardProps) {
  return (
    <div
      className={`rounded-2xl border p-4 mb-2.5 cursor-pointer transition-all bg-zinc-900 ${cardBorder[task.status] ?? 'border-zinc-800'} ${isActive ? 'ring-1 ring-emerald-500/40 shadow-lg shadow-emerald-500/5' : 'hover:border-zinc-700'}`}
      onClick={onActivate}
    >
      <div className="flex items-start gap-3">
        {task.priority && (
          <span className={`text-sm px-2 py-0.5 rounded-lg border font-mono shrink-0 mt-0.5 ${priorityColor[task.priority]}`}>
            {task.priority}
          </span>
        )}
        <span className="text-base text-zinc-100 font-medium leading-snug flex-1">{task.title}</span>
      </div>

      {task.next_action && (
        <p className="text-sm text-zinc-500 mt-1.5 ml-1 pl-3 border-l border-zinc-700">→ {task.next_action}</p>
      )}

      {isActive && (
        <div className="flex gap-2 mt-3">
          <button
            onClick={e => { e.stopPropagation(); onDone() }}
            className="flex-1 text-sm py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors"
          >
            Done
          </button>
          <button
            onClick={e => { e.stopPropagation(); onStuck() }}
            className="flex-1 text-sm py-2 rounded-xl bg-orange-600/60 hover:bg-orange-500 text-white font-medium transition-colors"
          >
            Stuck
          </button>
          <button
            onClick={e => { e.stopPropagation(); onSkip() }}
            className="flex-1 text-sm py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium transition-colors"
          >
            Skip
          </button>
        </div>
      )}
    </div>
  )
}
