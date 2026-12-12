import { TagRepository } from '../repositories/TagRepository';
import { LocalDatabase } from './LocalDatabase';

export class SqliteTagRepository implements TagRepository {
  constructor(private readonly localDatabase: LocalDatabase) {}

  async getTags(): Promise<string[]> {
    const rows = await this.localDatabase.database.getAllAsync<{
      name: string;
    }>('SELECT name FROM task_tag ORDER BY rowid');
    return rows.map(row => row.name);
  }

  async add(name: string): Promise<void> {
    await this.localDatabase.database.runAsync(
      'INSERT INTO task_tag (name) VALUES (?)',
      name,
    );
  }

  async rename(currentName: string, nextName: string): Promise<void> {
    await this.localDatabase.database.runAsync(
      'UPDATE task_tag SET name = ? WHERE name = ?',
      nextName,
      currentName,
    );
  }

  async delete(name: string): Promise<void> {
    await this.localDatabase.database.runAsync(
      'DELETE FROM task_tag WHERE name = ?',
      name,
    );
  }
}
