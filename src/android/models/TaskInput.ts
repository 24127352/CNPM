import { Priority, TaskCategory } from './enums';

export interface TaskInput {
  title: string;
  description?: string | null;
  date?: string;
  time?: string;
  category?: TaskCategory | null;
  priority?: Priority;
}

export interface ValidatedTaskInput {
  title: string;
  description: string | null;
  date: string;
  time: string;
  category: TaskCategory;
  priority: Priority;
}
