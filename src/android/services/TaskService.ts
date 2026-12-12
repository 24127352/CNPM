import {
  Category,
  ChangeType,
  Priority,
  TaskCategory,
  TaskStatus,
} from '../models/enums';
import { PendingChange } from '../models/PendingChange';
import { Task, TaskEntity } from '../models/Task';
import { TaskInput, ValidatedTaskInput } from '../models/TaskInput';
import { SyncQueueRepository } from '../repositories/SyncQueueRepository';
import { TaskRepository } from '../repositories/TaskRepository';
import { getToday } from '../utils/date';
import { createId } from '../utils/id';
import { TaskValidator } from './TaskValidator';

// Realises: FR-01–08, NFR-07.
export class TaskService {
  constructor(
    private readonly tasks: TaskRepository,
    private readonly queue: SyncQueueRepository,
    private readonly validator = new TaskValidator(),
  ) {}

  async createTask(input: TaskInput): Promise<Task> {
    const normalized = this.normalize(
      input,
      Category.WORK,
      Priority.MEDIUM,
      getToday(),
      '09:00',
    );
    this.validate(normalized);
    const now = new Date().toISOString();
    const task = new TaskEntity({
      ...normalized,
      id: createId(),
      status: TaskStatus.ACTIVE,
      createdAt: now,
      updatedAt: now,
    });

    await this.tasks.transaction(async () => {
      await this.tasks.save(task);
      await this.enqueue(task, ChangeType.CREATE, task);
    });
    return task;
  }

  async updateTask(id: string, input: TaskInput): Promise<Task> {
    let updatedTask: Task | null = null;
    await this.tasks.transaction(async () => {
      const current = await this.requireTask(id);
      const normalized = this.normalize(
        input,
        current.category,
        current.priority,
        current.date,
        current.time,
      );
      this.validate(normalized);
      const task = new TaskEntity(current);
      task.update(normalized, new Date().toISOString());
      await this.tasks.save(task);
      await this.enqueue(task, ChangeType.UPDATE, task);
      updatedTask = task;
    });
    if (!updatedTask) throw new Error('Task update did not complete');
    return updatedTask;
  }

  async deleteTask(id: string): Promise<void> {
    await this.deleteTasks([id]);
  }

  async deleteTasks(ids: string[]): Promise<void> {
    const uniqueIds = [...new Set(ids)];
    if (uniqueIds.length === 0) return;
    await this.tasks.transaction(async () => {
      for (const id of uniqueIds) {
        const task = await this.requireTask(id);
        await this.tasks.delete(id);
        await this.enqueue(task, ChangeType.DELETE, task);
      }
    });
  }

  async toggleStatus(id: string): Promise<Task> {
    let updatedTask: Task | null = null;
    await this.tasks.transaction(async () => {
      const task = new TaskEntity(await this.requireTask(id));
      if (task.isCompleted()) task.revert();
      else task.markCompleted();
      task.updatedAt = new Date().toISOString();
      await this.tasks.save(task);
      await this.enqueue(task, ChangeType.UPDATE, task);
      updatedTask = task;
    });
    if (!updatedTask) throw new Error('Task status change did not complete');
    return updatedTask;
  }

  private normalize(
    input: TaskInput,
    defaultCategory: TaskCategory,
    defaultPriority: Priority,
    defaultDate: string,
    defaultTime: string,
  ): ValidatedTaskInput {
    return {
      title: input.title.trim(),
      description: input.description ?? null,
      date: input.date ?? defaultDate,
      time: input.time ?? defaultTime,
      category: input.category ?? defaultCategory,
      priority: input.priority ?? defaultPriority,
    };
  }

  private validate(input: ValidatedTaskInput): void {
    const errors = this.validator.validate(input);
    if (Object.keys(errors).length > 0) {
      throw new Error(Object.values(errors).join('. '));
    }
  }

  private async requireTask(id: string): Promise<Task> {
    const task = await this.tasks.findById(id);
    if (!task) throw new Error(`Task not found: ${id}`);
    return task;
  }

  private async enqueue(
    task: Task,
    type: ChangeType,
    snapshot: Task,
  ): Promise<void> {
    const change: PendingChange = {
      id: createId(),
      taskId: task.id,
      type,
      snapshot,
      changedAt: new Date().toISOString(),
    };
    await this.queue.enqueue(change);
  }
}
