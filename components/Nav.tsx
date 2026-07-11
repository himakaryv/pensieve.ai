'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const tabs = [
  { href: '/', label: 'Command' },
  { href: '/sheet', label: 'Sheet' },
  { href: '/pensieve', label: 'Pensieve' },
]

export default function Nav() {
  const path = usePathname()
  return (
    <nav className="flex border-b border-zinc-800 bg-zinc-950 shrink-0">
      {tabs.map(t => (
        <Link
          key={t.href}
          href={t.href}
          className={`px-4 py-2.5 text-sm font-medium transition-colors ${
            path === t.href
              ? 'text-zinc-100 border-b-2 border-emerald-500'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  )
}
