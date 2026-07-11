import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// Categories that should never appear in the Focus View "today" feed
const FOCUS_EXCLUDED = ['pensieve', 'interviews', 'follow_ups', 'job_pipeline', 'reading']

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category')
  const status   = searchParams.get('status')
  const today    = searchParams.get('today')
  const focus    = searchParams.get('focus') // focus=1 → only actionable task categories

  let query = supabase.from('tasks').select('*')
  if (category) query = query.eq('category', category)
  if (status)   query = query.eq('status', status)
  if (today) {
    const d = req.headers.get('x-local-date') ?? new Date().toISOString().split('T')[0]
    query = query.or(`scheduled_for.eq.${d},scheduled_for.is.null`)
  }
  if (focus) {
    // Only career_assets and personal show in Focus View by default
    query = query.in('category', ['career_assets', 'personal'])
  }

  const { data, error } = await query
    .order('priority', { ascending: true })
    .order('created_at', { ascending: true })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { data, error } = await supabase.from('tasks').insert(body).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
