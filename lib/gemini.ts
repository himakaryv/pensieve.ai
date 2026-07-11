import { GoogleGenerativeAI } from '@google/generative-ai'
import type { Task } from '@/types/task'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

export async function getNextTask(tasks: Task[]): Promise<{ task: string; why: string }> {
  const list = tasks
    .map((t, i) => `${i + 1}. [${t.priority}] ${t.title}${t.next_action ? ` — next: ${t.next_action}` : ''}`)
    .join('\n')

  const result = await model.generateContent(
    `You are a focused execution assistant. Here are the user's current tasks sorted by priority:\n${list}\n\nPick the single most important task to start right now.\nReply in this exact format:\nTASK: [title exactly as written]\nWHY: [one sentence, max 10 words]`
  )
  const text = result.response.text()
  const taskMatch = text.match(/TASK:\s*(.+)/)
  const whyMatch = text.match(/WHY:\s*(.+)/)
  return {
    task: taskMatch?.[1]?.trim() ?? tasks[0]?.title ?? '',
    why: whyMatch?.[1]?.trim() ?? 'Highest priority item.',
  }
}

export async function getEncouragement(taskTitle: string, type: 'done' | 'stuck'): Promise<string> {
  const prompt =
    type === 'done'
      ? `The user just completed: "${taskTitle}". Give one short encouraging line. No fluff, no emojis, max 10 words.`
      : `The user is stuck on: "${taskTitle}". Give a brief practical reframe in 1-2 sentences. Be direct, not motivational-poster.`

  const result = await model.generateContent(prompt)
  return result.response.text().trim()
}

export async function processPensieve(items: Task[]): Promise<Array<{
  id: string
  title: string
  suggested_category: string
  suggested_priority: string
  reason: string
}>> {
  const list = items.map((t, i) => `${i + 1}. ${t.title}${t.notes ? ` (${t.notes})` : ''}`).join('\n')

  const result = await model.generateContent(
    `The user has a brain dump inbox. Categorize each item below.\n\nAvailable categories: job_pipeline, follow_ups, career_assets, personal, reading\nAvailable priorities: P0 (urgent), P1 (important), P2 (someday), P3 (low)\n\nItems:\n${list}\n\nFor each item reply in this exact format (one per line, pipe-separated):\nITEM_NUMBER|category|priority|reason (max 5 words)`
  )

  const text = result.response.text()
  const lines = text.split('\n').filter(l => /^\d+\|/.test(l))

  return lines.map(line => {
    const [numStr, category, priority, reason] = line.split('|')
    const idx = parseInt(numStr) - 1
    const item = items[idx]
    return {
      id: item?.id ?? '',
      title: item?.title ?? '',
      suggested_category: category?.trim() ?? 'personal',
      suggested_priority: priority?.trim() ?? 'P2',
      reason: reason?.trim() ?? '',
    }
  }).filter(s => s.id)
}
