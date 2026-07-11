export type Category =
  | 'job_pipeline'
  | 'follow_ups'
  | 'interviews'
  | 'career_assets'
  | 'personal'
  | 'reading'
  | 'pensieve'

export type Priority = 'P0' | 'P1' | 'P2' | 'P3'

export type Status = string // free-form to support Excel values + app values (todo/done/stuck/active/skipped)

export interface Task {
  id: string
  title: string
  category: Category
  priority: Priority | null
  next_action: string | null
  status: Status
  notes: string | null
  link: string | null
  // job_pipeline
  company: string | null
  role: string | null
  referrer: string | null
  // follow_ups
  person: string | null
  // interviews
  stage: string | null
  interview_date: string | null
  // pensieve
  processed: boolean
  created_at: string
  completed_at: string | null
  scheduled_for: string | null
}
