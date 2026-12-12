import { Priority, TaskCategory, TaskStatus } from './enums';

export interface TaskFilter {
  category: TaskCategory | null;
  status: TaskStatus | null;
  priority: Priority | null;
}

export const EMPTY_FILTER: TaskFilter = {
  category: null,
  status: null,
  priority: null,
};
