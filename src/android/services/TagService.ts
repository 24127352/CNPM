import { ChangeType } from '../models/enums';
import { Task } from '../models/Task';
import { PendingChange } from '../models/PendingChange';
import { SyncQueueRepository } from '../repositories/SyncQueueRepository';
import { TagRepository } from '../repositories/TagRepository';
import { TaskRepository } from '../repositories/TaskRepository';
import { createId } from '../utils/id';

export class TagService {
  constructor(
    private readonly tags: TagRepository,
    private readonly tasks: TaskRepository,
    private readonly queue: SyncQueueRepository,
  ) {}

  getTags(): Promise<string[]> {
    return this.tags.getTags();
  }

  async addTag(value: string): Promise<string> {
    const name = this.normalize(value);
    await this.assertAvailable(name);
    await this.tags.add(name);
    return name;
  }

  async renameTag(currentName: string, value: string): Promise<void> {
    const nextName = this.normalize(value);
    await this.tasks.transaction(async () => {
      const currentTags = await this.tags.getTags();
      this.requireTag(currentTags, currentName);
      if (currentName.toLocaleLowerCase() === nextName.toLocaleLowerCase()) {
        if (currentName !== nextName) {
          await this.tags.rename(currentName, nextName);
          await this.updateTasksWithTag(currentName, nextName);
        }
        return;
      }
      this.assertNameAvailable(currentTags, nextName, currentName);
      await this.tags.rename(currentName, nextName);
      await this.updateTasksWithTag(currentName, nextName);
    });
  }

  async deleteTag(name: string): Promise<string> {
    let fallback = '';
    await this.tasks.transaction(async () => {
      const currentTags = await this.tags.getTags();
      this.requireTag(currentTags, name);
      if (currentTags.length < 2) {
        throw new Error('At least one tag must remain');
      }
      fallback = currentTags.find(tag => tag !== name) ?? currentTags[0];
      await this.updateTasksWithTag(name, fallback);
      await this.tags.delete(name);
    });
    return fallback;
  }

  private async updateTasksWithTag(
    oldName: string,
    nextName: string,
  ): Promise<void> {
    const tasks = await this.tasks.findAll();
    const now = new Date().toISOString();
    for (const existing of tasks) {
      if (existing.category !== oldName) continue;
      const task: Task = {
        ...existing,
        category: nextName,
        updatedAt: now,
      };
      await this.tasks.save(task);
      await this.queue.enqueue({
        id: createId(),
        taskId: task.id,
        type: ChangeType.UPDATE,
        snapshot: task,
        changedAt: now,
      } satisfies PendingChange);
    }
  }

  private async assertAvailable(name: string): Promise<void> {
    this.assertNameAvailable(await this.tags.getTags(), name);
  }

  private assertNameAvailable(
    currentTags: string[],
    name: string,
    except?: string,
  ): void {
    const normalized = name.toLocaleLowerCase();
    if (
      currentTags.some(
        tag => tag !== except && tag.toLocaleLowerCase() === normalized,
      )
    ) {
      throw new Error(`A tag named "${name}" already exists`);
    }
  }

  private requireTag(currentTags: string[], name: string): void {
    if (!currentTags.includes(name)) {
      throw new Error(`Tag not found: ${name}`);
    }
  }

  private normalize(value: string): string {
    const name = value.trim();
    if (name.length < 1 || name.length > 30) {
      throw new Error('Tag names must be 1 to 30 characters');
    }
    return name;
  }
}
