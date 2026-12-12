import { PendingChange } from '../models/PendingChange';

export interface SyncQueueRepository {
  enqueue(change: PendingChange): Promise<void>;
}
