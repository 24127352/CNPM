import { TaskFilter } from '../models/TaskFilter';
import { Task } from '../models/Task';

// Realises: FR-13–16, FR-19, FR-20.
export class FilterService {
  filter(tasks: Task[], filter: TaskFilter): Task[] {
    return tasks.filter(
      task =>
        (!filter.category || task.category === filter.category) &&
        (!filter.status || task.status === filter.status) &&
        (!filter.priority || task.priority === filter.priority),
    );
  }

  search(tasks: Task[], keyword: string): Task[] {
    const query = keyword.trim().toLocaleLowerCase();
    if (!query) return tasks;
    return tasks.filter(task => task.title.toLocaleLowerCase().includes(query));
  }
}
