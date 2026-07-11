import type { Metadata } from 'next'
import './globals.css'
import Nav from '@/components/Nav'

export const metadata: Metadata = {
  title: 'Pensieve',
  description: 'Your personal execution system',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full flex flex-col bg-zinc-950 text-zinc-200 antialiased">
        <div className="flex-1 overflow-hidden flex flex-col max-w-2xl w-full mx-auto">
          <Nav />
          <main className="flex-1 overflow-hidden">{children}</main>
        </div>
      </body>
    </html>
  )
}
