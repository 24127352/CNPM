import * as SQLite from 'expo-sqlite';

// Realises: FR-06, FR-07, NFR-07.
export class LocalDatabase {
  private constructor(readonly database: SQLite.SQLiteDatabase) {}

  static async open(): Promise<LocalDatabase> {
    const database = await SQLite.openDatabaseAsync('whatyadoing.db');
    const localDatabase = new LocalDatabase(database);
    await localDatabase.migrate();
    return localDatabase;
  }

  private async migrate(): Promise<void> {
    const result = await this.database.getFirstAsync<{ user_version: number }>(
      'PRAGMA user_version',
    );
    let version = result?.user_version ?? 0;
    if (version < 1) {
      await this.database.withTransactionAsync(async () => {
        await this.database.execAsync(`
          CREATE TABLE IF NOT EXISTS task (
            id TEXT PRIMARY KEY NOT NULL,
            title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 100),
            description TEXT NULL CHECK (description IS NULL OR length(description) <= 500),
            priority TEXT NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('HIGH','MEDIUM','LOW')),
            status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','COMPLETED')),
            task_date TEXT NOT NULL,
            category TEXT NOT NULL DEFAULT 'WORK' CHECK (category IN ('WORK','HEALTH','PERSONAL')),
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
          CREATE INDEX IF NOT EXISTS idx_task_date ON task(task_date);
          CREATE TABLE IF NOT EXISTS sync_queue (
            id TEXT PRIMARY KEY NOT NULL,
            task_id TEXT NOT NULL,
            change_type TEXT NOT NULL CHECK (change_type IN ('CREATE','UPDATE','DELETE')),
            snapshot TEXT NULL,
            changed_at TEXT NOT NULL
          );
          CREATE INDEX IF NOT EXISTS idx_sync_queue_changed_at ON sync_queue(changed_at);
          CREATE TABLE IF NOT EXISTS app_setting (
            key TEXT PRIMARY KEY NOT NULL,
            value TEXT NOT NULL
          );
          PRAGMA user_version = 1;
        `);
      });
      version = 1;
    }

    if (version < 2) {
      await this.database.withTransactionAsync(async () => {
        await this.database.execAsync(`
          CREATE TABLE task_v2 (
            id TEXT PRIMARY KEY NOT NULL,
            title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 100),
            description TEXT NULL CHECK (description IS NULL OR length(description) <= 500),
            priority TEXT NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('HIGH','MEDIUM','LOW')),
            status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','COMPLETED')),
            task_date TEXT NOT NULL,
            task_time TEXT NOT NULL DEFAULT '09:00',
            category TEXT NOT NULL DEFAULT 'WORK',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
          );
          INSERT INTO task_v2
            (id, title, description, priority, status, task_date, task_time, category, created_at, updated_at)
          SELECT id, title, description, priority, status, task_date, '09:00', category, created_at, updated_at
          FROM task;
          DROP TABLE task;
          ALTER TABLE task_v2 RENAME TO task;
          CREATE INDEX idx_task_date ON task(task_date);
          CREATE TABLE task_tag (
            name TEXT PRIMARY KEY COLLATE NOCASE NOT NULL
          );
          INSERT INTO task_tag (name) VALUES ('WORK'), ('HEALTH'), ('PERSONAL');
          PRAGMA user_version = 2;
        `);
      });
      version = 2;
    }

    if (version < 3) {
      await this.database.withTransactionAsync(async () => {
        await this.database.execAsync(`
          DELETE FROM sync_queue
          WHERE task_id IN (
            SELECT id FROM task
            WHERE description = 'Development-only performance sample'
              AND title GLOB 'Sample task [0-9]*'
              AND length(substr(title, 13)) > 0
              AND substr(title, 13) NOT GLOB '*[^0-9]*'
          );
          DELETE FROM task
          WHERE description = 'Development-only performance sample'
            AND title GLOB 'Sample task [0-9]*'
            AND length(substr(title, 13)) > 0
            AND substr(title, 13) NOT GLOB '*[^0-9]*';
          PRAGMA user_version = 3;
        `);
      });
    }
  }
}
