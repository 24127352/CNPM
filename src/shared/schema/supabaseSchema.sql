CREATE TABLE IF NOT EXISTS public.cloud_task (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 100),
  description text NULL CHECK (description IS NULL OR char_length(description) <= 500),
  priority text NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('HIGH', 'MEDIUM', 'LOW')),
  status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED')),
  task_date date NOT NULL,
  category text NOT NULL DEFAULT 'WORK' CHECK (category IN ('WORK', 'HEALTH', 'PERSONAL')),
  updated_at timestamptz NOT NULL,
  synced_at timestamptz NOT NULL DEFAULT now()
);
