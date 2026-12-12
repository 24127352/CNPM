import { DailyProgress } from '../models/DailyProgress';
import { Task } from '../models/Task';

// Realises: FR-17, FR-18, BR-07.
export class ProgressService {
  calculate(date: string, tasks: Task[]): DailyProgress {
    const dayTasks = tasks.filter(task => task.date === date);
    const completed = dayTasks.filter(
      task => task.status === 'COMPLETED',
    ).length;
    const total = dayTasks.length;
    return {
      completed,
      total,
      percent: total === 0 ? 0 : Math.round((completed / total) * 100),
    };
  }
}
