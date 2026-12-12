import { Priority, TaskCategory, TaskStatus } from './enums';
import { ValidatedTaskInput } from './TaskInput';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  date: string;
  time: string;
  status: TaskStatus;
  priority: Priority;
  category: TaskCategory;
  createdAt: string;
  updatedAt: string;
}

// Realises: FR-01–05.
export class TaskEntity implements Task {
  id!: string;
  title!: string;
  description!: string | null;
  date!: string;
  time!: string;
  status!: TaskStatus;
  priority!: Priority;
  category!: TaskCategory;
  createdAt!: string;
  updatedAt!: string;

  constructor(task: Task) {
    this.id = task.id;
    this.title = task.title;
    this.description = task.description;
    this.date = task.date;
    this.time = task.time;
    this.status = task.status;
    this.priority = task.priority;
    this.category = task.category;
    this.createdAt = task.createdAt;
    this.updatedAt = task.updatedAt;
  }

  update(input: ValidatedTaskInput, updatedAt: string): void {
    this.title = input.title.trim();
    this.description = input.description || null;
    this.date = input.date;
    this.time = input.time;
    this.priority = input.priority;
    this.category = input.category;
    this.updatedAt = updatedAt;
  }

  markCompleted(): void {
    this.status = TaskStatus.COMPLETED;
  }

  revert(): void {
    this.status = TaskStatus.ACTIVE;
  }

  isCompleted(): boolean {
    return this.status === TaskStatus.COMPLETED;
  }
}
