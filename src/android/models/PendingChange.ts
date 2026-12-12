import { ChangeType } from './enums';
import { Task } from './Task';

export interface PendingChange {
  id: string;
  taskId: string;
  type: ChangeType;
  snapshot: Task | null;
  changedAt: string;
}
