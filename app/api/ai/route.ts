import { NextRequest, NextResponse } from 'next/server'
import { getNextTask, getEncouragement, processPensieve } from '@/lib/gemini'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { type, context } = body

  try {
    if (type === 'next_task') {
      const result = await getNextTask(context.tasks)
      return NextResponse.json(result)
    }

    if (type === 'encouragement') {
      const message = await getEncouragement(context.taskTitle, context.outcome)
      return NextResponse.json({ message })
    }

    if (type === 'process_pensieve') {
      const suggestions = await processPensieve(context.items)
      return NextResponse.json({ suggestions })
    }

    return NextResponse.json({ error: 'Unknown type' }, { status: 400 })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'AI error' }, { status: 500 })
  }
}
