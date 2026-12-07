export const CREATE_TASK_TABLE = `
CREATE TABLE IF NOT EXISTS task (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 100),
  description TEXT NULL CHECK (description IS NULL OR length(description) <= 500),
  priority TEXT NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('HIGH', 'MEDIUM', 'LOW')),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED')),
  task_date TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'WORK' CHECK (category IN ('WORK', 'HEALTH', 'PERSONAL')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);`;

export const CREATE_SYNC_QUEUE_TABLE = `
CREATE TABLE IF NOT EXISTS sync_queue (
  id TEXT PRIMARY KEY NOT NULL,
  task_id TEXT NOT NULL,
  change_type TEXT NOT NULL CHECK (change_type IN ('CREATE', 'UPDATE', 'DELETE')),
  snapshot TEXT NULL,
  changed_at TEXT NOT NULL
);`;

export const CREATE_APP_SETTING_TABLE = `
CREATE TABLE IF NOT EXISTS app_setting (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);`;

export const SQLITE_SCHEMA = [
  CREATE_TASK_TABLE,
  CREATE_SYNC_QUEUE_TABLE,
  CREATE_APP_SETTING_TABLE,
] as const;
