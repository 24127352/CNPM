import { Task } from '../models/Task';

export interface TaskRepository {
  save(task: Task): Promise<void>;
  findById(id: string): Promise<Task | null>;
  findByDate(date: string): Promise<Task[]>;
  findAll(): Promise<Task[]>;
  datesWithTasks(): Promise<string[]>;
  delete(id: string): Promise<void>;
  transaction(action: () => Promise<void>): Promise<void>;
}
