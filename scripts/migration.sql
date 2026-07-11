-- Drop check constraints so status/category can hold Excel values freely
ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_status_check;
ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_category_check;

-- Add columns needed for full Excel replication
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS person text;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS stage text;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS interview_date text;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS processed boolean DEFAULT false;
