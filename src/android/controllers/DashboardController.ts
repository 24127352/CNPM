import { TaskFilter } from '../models/TaskFilter';
import { Task } from '../models/Task';
import { FilterService } from '../services/FilterService';
import { TaskRepository } from '../repositories/TaskRepository';

// Realises: FR-11–16, FR-19, FR-20.
export class DashboardController {
  constructor(
    private readonly tasks: TaskRepository,
    private readonly filters: FilterService,
  ) {}

  loadDay(date: string): Promise<Task[]> {
    return this.tasks.findByDate(date);
  }

  loadAll(): Promise<Task[]> {
    return this.tasks.findAll();
  }

  datesWithTasks(): Promise<string[]> {
    return this.tasks.datesWithTasks();
  }

  applyFilter(tasks: Task[], filter: TaskFilter): Task[] {
    return this.filters.filter(tasks, filter);
  }

  search(tasks: Task[], keyword: string): Task[] {
    return this.filters.search(tasks, keyword);
  }

  clearFilter(): TaskFilter {
    return { category: null, status: null, priority: null };
  }
}
