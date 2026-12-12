import { PendingChange } from '../models/PendingChange';
import { SyncQueueRepository } from '../repositories/SyncQueueRepository';
import { LocalDatabase } from './LocalDatabase';

// Realises: PA3 §5 sync queue persistence.
export class SqliteSyncQueueRepository implements SyncQueueRepository {
  constructor(private readonly localDatabase: LocalDatabase) {}

  async enqueue(change: PendingChange): Promise<void> {
    await this.localDatabase.database.runAsync(
      `INSERT INTO sync_queue (id, task_id, change_type, snapshot, changed_at)
       VALUES (?, ?, ?, ?, ?)`,
      change.id,
      change.taskId,
      change.type,
      change.snapshot ? JSON.stringify(change.snapshot) : null,
      change.changedAt,
    );
  }
}
