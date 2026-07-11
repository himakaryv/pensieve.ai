import { createClient } from '@supabase/supabase-js'
import type { Task } from '@/types/task'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(url, key)

export async function getTasks(filters?: {
  category?: string
  status?: string
  today?: boolean
}) {
  let query = supabase.from('tasks').select('*')

  if (filters?.category) query = query.eq('category', filters.category)
  if (filters?.status) query = query.eq('status', filters.status)
  if (filters?.today) {
    const today = new Date().toISOString().split('T')[0]
    query = query.or(`scheduled_for.eq.${today},scheduled_for.is.null`)
  }

  const { data, error } = await query.order('priority', { ascending: true }).order('created_at', { ascending: true })
  if (error) throw error
  return data as Task[]
}

export async function updateTask(id: string, updates: Partial<Task>) {
  const { data, error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as Task
}

export async function createTask(task: Omit<Task, 'id' | 'created_at'>) {
  const { data, error } = await supabase
    .from('tasks')
    .insert(task)
    .select()
    .single()
  if (error) throw error
  return data as Task
}

export async function deleteTask(id: string) {
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) throw error
}
