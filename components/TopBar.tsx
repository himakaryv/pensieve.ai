'use client'

interface TopBarProps {
  score: number
  activeTask: string | null
  elapsed: number
}

function fmt(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function TopBar({ score, activeTask, elapsed }: TopBarProps) {
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-zinc-900 border-b border-zinc-800">
      <span className="text-zinc-400 font-mono text-base tabular-nums">{fmt(elapsed)}</span>
      <span className="text-zinc-300 text-base truncate max-w-[50%] text-center">
        {activeTask ?? <span className="text-zinc-600">nothing active</span>}
      </span>
      <span className={`font-mono text-base font-semibold tabular-nums px-2 py-0.5 rounded-lg ${score > 0 ? 'text-emerald-400 bg-emerald-400/10' : 'text-zinc-600'}`}>
        {score}%
      </span>
    </div>
  )
}
