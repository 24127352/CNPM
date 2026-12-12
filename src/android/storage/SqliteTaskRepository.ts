import { Task, TaskEntity } from '../models/Task';
import { TaskRepository } from '../repositories/TaskRepository';
import { LocalDatabase } from './LocalDatabase';

interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  task_date: string;
  task_time: string;
  status: Task['status'];
  priority: Task['priority'];
  category: Task['category'];
  created_at: string;
  updated_at: string;
}

// Realises: FR-06, FR-07, NFR-07.
export class SqliteTaskRepository implements TaskRepository {
  constructor(private readonly localDatabase: LocalDatabase) {}

  async save(task: Task): Promise<void> {
    await this.localDatabase.database.runAsync(
      `INSERT OR REPLACE INTO task
       (id, title, description, task_date, task_time, status, priority, category, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      task.id,
      task.title,
      task.description,
      task.date,
      task.time,
      task.status,
      task.priority,
      task.category,
      task.createdAt,
      task.updatedAt,
    );
  }

  async findById(id: string): Promise<Task | null> {
    const row = await this.localDatabase.database.getFirstAsync<TaskRow>(
      'SELECT * FROM task WHERE id = ?',
      id,
    );
    return row ? this.toTask(row) : null;
  }

  async findByDate(date: string): Promise<Task[]> {
    const rows = await this.localDatabase.database.getAllAsync<TaskRow>(
      'SELECT * FROM task WHERE task_date = ? ORDER BY created_at',
      date,
    );
    return rows.map(row => this.toTask(row));
  }

  async findAll(): Promise<Task[]> {
    const rows = await this.localDatabase.database.getAllAsync<TaskRow>(
      'SELECT * FROM task ORDER BY task_date, created_at',
    );
    return rows.map(row => this.toTask(row));
  }

  async datesWithTasks(): Promise<string[]> {
    const rows = await this.localDatabase.database.getAllAsync<{
      task_date: string;
    }>('SELECT DISTINCT task_date FROM task');
    return rows.map(row => row.task_date);
  }

  async delete(id: string): Promise<void> {
    await this.localDatabase.database.runAsync(
      'DELETE FROM task WHERE id = ?',
      id,
    );
  }

  async transaction(action: () => Promise<void>): Promise<void> {
    await this.localDatabase.database.withTransactionAsync(action);
  }

  private toTask(row: TaskRow): Task {
    return new TaskEntity({
      id: row.id,
      title: row.title,
      description: row.description,
      date: row.task_date,
      time: row.task_time,
      status: row.status,
      priority: row.priority,
      category: row.category,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    });
  }
}
