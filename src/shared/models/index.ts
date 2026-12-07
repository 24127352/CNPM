import type {
  AppSettingKey,
  Category,
  ChangeType,
  Priority,
  TaskStatus,
} from '../constants/taskConstants.js';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  priority: Priority;
  status: TaskStatus;
  task_date: string;
  category: Category;
  created_at: string;
  updated_at: string;
}

export interface SyncQueueEntry {
  id: string;
  task_id: string;
  change_type: ChangeType;
  snapshot: string | null;
  changed_at: string;
}

export interface AppSetting {
  key: AppSettingKey;
  value: string;
}

export interface CloudTask {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  priority: Priority;
  status: TaskStatus;
  task_date: string;
  category: Category;
  updated_at: string;
  synced_at: string;
}

export interface SyncRequest {
  last_synced_at: string | null;
  changes: SyncQueueEntry[];
}

export interface SyncResponse {
  server_time: string;
  updated_tasks: CloudTask[];
  active_task_ids: string[];
  processed_queue_ids: string[];
}
