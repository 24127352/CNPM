import { Task } from '../models/Task';
import { TaskInput } from '../models/TaskInput';
import { TaskService } from '../services/TaskService';

// Realises: FR-01–08.
export class TaskController {
  constructor(private readonly tasks: TaskService) {}

  createTask(input: TaskInput): Promise<Task> {
    return this.tasks.createTask(input);
  }

  updateTask(id: string, input: TaskInput): Promise<Task> {
    return this.tasks.updateTask(id, input);
  }

  deleteTask(id: string): Promise<void> {
    return this.tasks.deleteTask(id);
  }

  deleteTasks(ids: string[]): Promise<void> {
    return this.tasks.deleteTasks(ids);
  }

  toggleStatus(id: string): Promise<Task> {
    return this.tasks.toggleStatus(id);
  }
}
