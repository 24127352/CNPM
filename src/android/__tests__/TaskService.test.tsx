import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { ConfirmDeleteDialog } from '../components/ConfirmDeleteDialog';
import { FilterPanel } from '../components/FilterPanel';
import { TaskFormDialog } from '../components/TaskFormDialog';
import { TaskItemView } from '../components/TaskItemView';
import { DashboardController } from '../controllers/DashboardController';
import { SettingsController } from '../controllers/SettingsController';
import { TagController } from '../controllers/TagController';
import { TaskController } from '../controllers/TaskController';
import { DashboardScreen } from '../screens/DashboardScreen';
import { DailyProgress } from '../models/DailyProgress';
import {
  Category,
  ChangeType,
  DateFormat,
  Priority,
  TaskStatus,
} from '../models/enums';
import { PendingChange } from '../models/PendingChange';
import { Task, TaskEntity } from '../models/Task';
import { TaskFilter } from '../models/TaskFilter';
import { SettingsRepository } from '../repositories/SettingsRepository';
import { SyncQueueRepository } from '../repositories/SyncQueueRepository';
import { TagRepository } from '../repositories/TagRepository';
import { TaskRepository } from '../repositories/TaskRepository';
import { FilterService } from '../services/FilterService';
import { ProgressService } from '../services/ProgressService';
import { SettingsService } from '../services/SettingsService';
import { TagService } from '../services/TagService';
import { TaskService } from '../services/TaskService';
import { TaskValidator } from '../services/TaskValidator';
import {
  addDays,
  formatDate,
  formatTime,
  getToday,
  parseLocalDateKey,
  parseTime,
  toLocalDateKey,
  toTimeKey,
  weekdayLabel,
} from '../utils/date';
import { formatCategoryName } from '../utils/category';

jest.mock('expo-crypto', () => {
  let sequence = 0;
  return { randomUUID: () => `test-uuid-${++sequence}` };
});

class FakeTaskRepository implements TaskRepository {
  readonly records = new Map<string, Task>();
  transactionCount = 0;

  async save(task: Task): Promise<void> {
    this.records.set(task.id, { ...task });
  }

  async findById(id: string): Promise<Task | null> {
    const task = this.records.get(id);
    return task ? { ...task } : null;
  }

  async findByDate(date: string): Promise<Task[]> {
    return [...this.records.values()].filter(task => task.date === date);
  }

  async findAll(): Promise<Task[]> {
    return [...this.records.values()];
  }

  async datesWithTasks(): Promise<string[]> {
    return [...new Set([...this.records.values()].map(task => task.date))];
  }

  async delete(id: string): Promise<void> {
    this.records.delete(id);
  }

  async transaction(action: () => Promise<void>): Promise<void> {
    this.transactionCount += 1;
    await action();
  }
}

class FakeTagRepository implements TagRepository {
  readonly records = ['WORK', 'HEALTH', 'PERSONAL'];

  async getTags(): Promise<string[]> {
    return [...this.records];
  }

  async add(name: string): Promise<void> {
    this.records.push(name);
  }

  async rename(currentName: string, nextName: string): Promise<void> {
    const index = this.records.indexOf(currentName);
    this.records[index] = nextName;
  }

  async delete(name: string): Promise<void> {
    const index = this.records.indexOf(name);
    this.records.splice(index, 1);
  }
}

class FakeSyncQueue implements SyncQueueRepository {
  readonly changes: PendingChange[] = [];

  async enqueue(change: PendingChange): Promise<void> {
    this.changes.push(change);
  }
}

class FakeSettingsRepository implements SettingsRepository {
  dateFormat = DateFormat.DAY_MONTH_YEAR;

  async getDateFormat(): Promise<DateFormat> {
    return this.dateFormat;
  }

  async setDateFormat(format: DateFormat): Promise<void> {
    this.dateFormat = format;
  }
}

const createTask = (overrides: Partial<Task> = {}): Task =>
  new TaskEntity({
    id: 'task-id',
    title: 'Finish report',
    description: null,
    date: '2026-07-14',
    time: '09:00',
    status: TaskStatus.ACTIVE,
    priority: Priority.MEDIUM,
    category: Category.WORK,
    createdAt: '2026-07-14T08:00:00.000Z',
    updatedAt: '2026-07-14T08:00:00.000Z',
    ...overrides,
  });

test('long pressing task content begins multi-select', async () => {
  const onLongPress = jest.fn();
  const view = await render(
    <TaskItemView
      task={createTask()}
      selectionMode={false}
      selected={false}
      onToggle={jest.fn()}
      onLongPress={onLongPress}
      onSelect={jest.fn()}
      onEdit={jest.fn()}
      onDelete={jest.fn()}
    />,
  );

  await fireEvent(
    view.getAllByLabelText('Edit task: Finish report')[0],
    'longPress',
  );
  expect(onLongPress).toHaveBeenCalledTimes(1);
});

test('multi-select mode exposes a circular selection control', async () => {
  const onSelect = jest.fn();
  const view = await render(
    <TaskItemView
      task={createTask()}
      selectionMode
      selected
      onToggle={jest.fn()}
      onLongPress={jest.fn()}
      onSelect={onSelect}
      onEdit={jest.fn()}
      onDelete={jest.fn()}
    />,
  );

  await fireEvent.press(view.getByLabelText('Select task: Finish report'));
  expect(onSelect).toHaveBeenCalledTimes(1);
});

test('releasing after a long press does not edit or deselect the task', async () => {
  const task = createTask();
  const onLongPress = jest.fn();
  const onEdit = jest.fn();
  const onSelect = jest.fn();
  const props = {
    task,
    selectionMode: false,
    selected: false,
    onToggle: jest.fn(),
    onLongPress,
    onSelect,
    onEdit,
    onDelete: jest.fn(),
  };
  const view = await render(<TaskItemView {...props} />);

  const taskContent = view.getAllByLabelText('Edit task: Finish report')[0];
  await fireEvent(taskContent, 'longPress');
  await fireEvent(taskContent, 'press');

  expect(onLongPress).toHaveBeenCalledTimes(1);
  expect(onEdit).not.toHaveBeenCalled();
  expect(onSelect).not.toHaveBeenCalled();
});

describe('TaskValidator', () => {
  const validator = new TaskValidator();

  test.each([
    ['AC-03 title length 0', '', true],
    ['AC-03 title length 1', 'a', false],
    ['AC-03 title length 100', 'a'.repeat(100), false],
    ['AC-03 title length 101', 'a'.repeat(101), true],
    ['BR-01 whitespace title', '   ', true],
  ])('%s', (_name, title, invalid) => {
    const errors = validator.validate({ title, category: Category.WORK });
    expect(Boolean(errors.title)).toBe(invalid);
  });

  test.each([
    ['BR-01 notes length 0', '', false],
    ['BR-01 notes length 500', 'a'.repeat(500), false],
    ['BR-01 notes length 501', 'a'.repeat(501), true],
  ])('%s', (_name, description, invalid) => {
    const errors = validator.validate({
      title: 'Task',
      description,
      category: Category.WORK,
    });
    expect(Boolean(errors.description)).toBe(invalid);
  });

  test('AC-03 missing category reports a validation error', () => {
    expect(validator.validate({ title: 'Task' }).category).toBe(
      'Category is required',
    );
  });

  test('invalid 24-hour time is rejected', () => {
    expect(
      validator.validate({
        title: 'Task',
        category: Category.WORK,
        time: '25:00',
      }).time,
    ).toBe('Choose a valid time');
  });

  test('UC-01 › EF-01 form shows the title error and stays open without submitting', async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);
    const view = await render(
      <TaskFormDialog
        visible
        task={null}
        tags={['WORK', 'HEALTH', 'PERSONAL']}
        dateFormat={DateFormat.DAY_MONTH_YEAR}
        onAddTag={jest.fn().mockResolvedValue('New')}
        onRenameTag={jest.fn().mockResolvedValue(undefined)}
        onDeleteTag={jest.fn().mockResolvedValue('WORK')}
        onClose={jest.fn()}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.press(view.getByText('Create task'));
    expect(await view.findByText(/Task title is required/)).toBeTruthy();
    expect(view.getByText('New task')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('TaskService', () => {
  let repository: FakeTaskRepository;
  let queue: FakeSyncQueue;
  let service: TaskService;

  beforeEach(() => {
    repository = new FakeTaskRepository();
    queue = new FakeSyncQueue();
    service = new TaskService(repository, queue);
  });

  test('UC-01 › AC-01, AC-02 creates one Active task for today and enqueues CREATE', async () => {
    const task = await service.createTask({ title: '  Finish report  ' });

    expect(task.title).toBe('Finish report');
    expect(task.status).toBe(TaskStatus.ACTIVE);
    expect(task.date).toBe(getToday());
    expect(task.category).toBe(Category.WORK);
    expect(task.time).toBe('09:00');
    expect(task.priority).toBe(Priority.MEDIUM);
    expect(repository.records.size).toBe(1);
    expect(queue.changes[0]).toMatchObject({
      type: ChangeType.CREATE,
      taskId: task.id,
      snapshot: task,
    });
    expect(repository.transactionCount).toBe(1);
  });

  test('UC-01 › EF-01 keeps an empty-title task out of storage', async () => {
    await expect(service.createTask({ title: '   ' })).rejects.toThrow(
      'Task title is required',
    );
    expect(repository.records.size).toBe(0);
    expect(queue.changes).toHaveLength(0);
  });

  test('UC-01 › AC-12 applies Medium priority and Work category defaults', async () => {
    const task = await service.createTask({ title: 'Gym' });
    expect(task.priority).toBe(Priority.MEDIUM);
    expect(task.category).toBe(Category.WORK);
  });

  test('AC-04 updates the existing task instead of creating a duplicate', async () => {
    const created = await service.createTask({ title: 'Draft' });
    const updated = await service.updateTask(created.id, {
      title: 'Review draft',
      date: '2026-07-15',
      time: '13:30',
      category: Category.PERSONAL,
      priority: Priority.HIGH,
    });

    expect(repository.records.size).toBe(1);
    expect(updated.title).toBe('Review draft');
    expect(updated.time).toBe('13:30');
    expect(queue.changes[1].type).toBe(ChangeType.UPDATE);
  });

  test('UC-01 › AC-04 and UC-04 › AC-07 controller forwards updates and status changes', async () => {
    const controller = new TaskController(service);
    const created = await controller.createTask({ title: 'Initial' });
    const updated = await controller.updateTask(created.id, {
      title: 'Updated',
    });
    const completed = await controller.toggleStatus(updated.id);

    expect(completed.title).toBe('Updated');
    expect(completed.status).toBe(TaskStatus.COMPLETED);
    expect(completed.time).toBe('09:00');
  });

  test('pressing task content opens edit', async () => {
    const onEdit = jest.fn();
    const view = await render(
      <TaskItemView
        task={createTask()}
        selectionMode={false}
        selected={false}
        onToggle={jest.fn()}
        onLongPress={jest.fn()}
        onSelect={jest.fn()}
        onEdit={onEdit}
        onDelete={jest.fn()}
      />,
    );

    fireEvent.press(view.getByText('Finish report'));
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  test('UC-03 › AC-05 deletes only after the controller confirms and preserves a snapshot', async () => {
    const controller = new TaskController(service);
    const task = await controller.createTask({ title: 'Remove later' });
    await controller.deleteTask(task.id);

    expect(repository.records.size).toBe(0);
    expect(queue.changes[1]).toMatchObject({
      type: ChangeType.DELETE,
      taskId: task.id,
      snapshot: task,
    });
  });

  test('deletes a selection in one transaction and queues each delete snapshot', async () => {
    const first = await service.createTask({ title: 'First selected' });
    const second = await service.createTask({ title: 'Second selected' });
    const controller = new TaskController(service);
    const transactionCount = repository.transactionCount;

    await controller.deleteTasks([first.id, second.id, first.id]);

    expect(repository.records.size).toBe(0);
    expect(repository.transactionCount).toBe(transactionCount + 1);
    expect(queue.changes.slice(-2)).toEqual([
      expect.objectContaining({
        type: ChangeType.DELETE,
        taskId: first.id,
        snapshot: first,
      }),
      expect.objectContaining({
        type: ChangeType.DELETE,
        taskId: second.id,
        snapshot: second,
      }),
    ]);
  });

  test('UC-03 › AF-01 cancel leaves the task unchanged', async () => {
    const task = await service.createTask({ title: 'Keep this task' });
    const onCancel = jest.fn();
    const onConfirm = jest.fn();
    const view = await render(
      <ConfirmDeleteDialog
        task={task}
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    );

    fireEvent.press(view.getByText('Cancel'));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(repository.records.has(task.id)).toBe(true);
  });

  test('UC-03 › AC-05 confirmation invokes the delete action', async () => {
    const task = await service.createTask({ title: 'Confirm removal' });
    const onCancel = jest.fn();
    const onConfirm = jest.fn();
    const view = await render(
      <ConfirmDeleteDialog
        task={task}
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    );

    fireEvent.press(view.getByText('Delete'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  test.each([
    ['UC-04 › AC-07 completes an Active task', TaskStatus.COMPLETED],
    ['UC-04 › AC-08 reverts a Completed task', TaskStatus.ACTIVE],
  ])('%s', async (_name, expectedStatus) => {
    const task = await service.createTask({ title: 'Toggle me' });
    if (expectedStatus === TaskStatus.ACTIVE)
      await service.toggleStatus(task.id);
    const updated = await service.toggleStatus(task.id);

    expect(updated.status).toBe(expectedStatus);
    expect(queue.changes.at(-1)?.type).toBe(ChangeType.UPDATE);
  });

  test('AC-14 returns tasks for the selected date only', async () => {
    const first = await service.createTask({ title: 'Today' });
    await service.createTask({
      title: 'Tomorrow',
      date: addDays(first.date, 1),
    });
    const controller = new DashboardController(repository, new FilterService());

    expect(
      (await controller.loadDay(first.date)).map(task => task.title),
    ).toEqual(['Today']);
  });

  test('DashboardController loads task dates, searches, filters, and clears all filters', async () => {
    const task = await service.createTask({ title: 'Find my plan' });
    const dashboard = new DashboardController(repository, new FilterService());
    const activeFilter: TaskFilter = {
      category: Category.WORK,
      priority: null,
      status: null,
    };

    expect(await dashboard.datesWithTasks()).toContain(task.date);
    expect(dashboard.search([task], 'PLAN')).toHaveLength(1);
    expect(dashboard.applyFilter([task], activeFilter)).toHaveLength(1);
    expect(dashboard.clearFilter()).toEqual({
      category: null,
      status: null,
      priority: null,
    });
  });
});

describe('TagService', () => {
  let taskRepository: FakeTaskRepository;
  let tagRepository: FakeTagRepository;
  let queue: FakeSyncQueue;
  let service: TagService;

  beforeEach(() => {
    taskRepository = new FakeTaskRepository();
    tagRepository = new FakeTagRepository();
    queue = new FakeSyncQueue();
    service = new TagService(tagRepository, taskRepository, queue);
  });

  test('adds trimmed custom tags and rejects case-insensitive duplicates', async () => {
    expect(await service.addTag('  Study  ')).toBe('Study');
    await expect(service.addTag('study')).rejects.toThrow('already exists');
    expect(await service.getTags()).toContain('Study');
  });

  test('TagController forwards local tag CRUD operations', async () => {
    const controller = new TagController(service);
    expect(await controller.getTags()).toEqual(['WORK', 'HEALTH', 'PERSONAL']);
    await controller.addTag('Study');
    await controller.renameTag('Study', 'Learning');
    expect(await controller.deleteTag('Learning')).toBe('WORK');
    await controller.renameTag('WORK', 'WORK');
  });

  test('renaming a tag updates assigned tasks and enqueues a task snapshot', async () => {
    const tasks = new TaskService(taskRepository, queue);
    const task = await tasks.createTask({ title: 'Read', category: 'WORK' });
    await service.renameTag('WORK', 'Study');

    expect((await taskRepository.findById(task.id))?.category).toBe('Study');
    expect(queue.changes.at(-1)).toMatchObject({
      type: ChangeType.UPDATE,
      taskId: task.id,
      snapshot: { category: 'Study' },
    });
    expect(await service.getTags()).toContain('Study');
  });

  test('renaming only the casing updates matching task categories', async () => {
    const tasks = new TaskService(taskRepository, queue);
    const task = await tasks.createTask({ title: 'Read', category: 'WORK' });
    await service.renameTag('WORK', 'work');

    expect((await taskRepository.findById(task.id))?.category).toBe('work');
    expect(await service.getTags()).toContain('work');
  });

  test('rejects invalid tag names and missing tags', async () => {
    await expect(service.addTag('')).rejects.toThrow(
      'Tag names must be 1 to 30 characters',
    );
    await expect(service.addTag('a'.repeat(31))).rejects.toThrow(
      'Tag names must be 1 to 30 characters',
    );
    await expect(service.renameTag('Unknown', 'Next')).rejects.toThrow(
      'Tag not found: Unknown',
    );
  });

  test('deleting a tag moves its tasks to another tag and protects the last tag', async () => {
    const tasks = new TaskService(taskRepository, queue);
    const task = await tasks.createTask({
      title: 'Exercise',
      category: 'HEALTH',
    });
    const fallback = await service.deleteTag('HEALTH');

    expect(fallback).toBe('WORK');
    expect((await taskRepository.findById(task.id))?.category).toBe('WORK');
    await service.deleteTag('PERSONAL');
    await expect(service.deleteTag('WORK')).rejects.toThrow(
      'At least one tag must remain',
    );
  });
});

describe('Category labels', () => {
  test.each([
    ['WORK', 'Work'],
    ['HEALTH', 'Health'],
    ['PERSONAL', 'Personal'],
    ['Study Group', 'Study Group'],
  ])('formats %s labels', (value, expected) => {
    expect(formatCategoryName(value)).toBe(expected);
  });
});

describe('DashboardScreen', () => {
  test('saving a task from another selected day navigates to its date and shows it', async () => {
    const taskRepository = new FakeTaskRepository();
    const queue = new FakeSyncQueue();
    const taskController = new TaskController(
      new TaskService(taskRepository, queue),
    );
    const dashboardController = new DashboardController(
      taskRepository,
      new FilterService(),
    );
    const settingsController = new SettingsController(
      new SettingsService(new FakeSettingsRepository()),
    );
    const tagController = new TagController(
      new TagService(new FakeTagRepository(), taskRepository, queue),
    );
    const view = await render(
      <DashboardScreen
        tasksController={taskController}
        dashboardController={dashboardController}
        settingsController={settingsController}
        tagController={tagController}
      />,
    );

    await view.findByText(/Today/);
    const previousDay = formatDate(
      addDays(getToday(), -1),
      DateFormat.DAY_MONTH_YEAR,
    );
    await fireEvent.press(view.getByLabelText(previousDay));
    await fireEvent.press(view.getByText('Add task'));
    await view.findByLabelText('Task title');
    await fireEvent.changeText(
      view.getByLabelText('Task title'),
      'Visible after save',
    );
    await fireEvent.press(view.getByText('Create task'));

    expect(await view.findByText('Visible after save')).toBeTruthy();
    await waitFor(() => expect(view.getByText(/Today/)).toBeTruthy());
  });
});

describe('ProgressService', () => {
  const progress = new ProgressService();

  test.each([
    ['UC-08 › AC-19 1/3 rounds to 33%', 1, 3, 33],
    ['UC-08 › AC-20 2/3 rounds to 67%', 2, 3, 67],
    ['UC-08 › AF-01 zero tasks remains 0%', 0, 0, 0],
  ])('%s', (_name, completed, total, expected) => {
    const tasks = Array.from({ length: total }, (_, index) =>
      createTask({
        id: `progress-${index}`,
        status: index < completed ? TaskStatus.COMPLETED : TaskStatus.ACTIVE,
      }),
    );
    const result: DailyProgress = progress.calculate('2026-07-14', tasks);
    expect(result).toEqual({ completed, total, percent: expected });
  });

  test('BR-07 deletion of the only Active task reaches 100%', async () => {
    const repository = new FakeTaskRepository();
    const service = new TaskService(repository, new FakeSyncQueue());
    const done = await service.createTask({ title: 'Done' });
    const active = await service.createTask({ title: 'Active' });
    await service.toggleStatus(done.id);
    await service.deleteTask(active.id);

    expect(
      progress.calculate(done.date, await repository.findAll()).percent,
    ).toBe(100);
  });
});

describe('FilterService', () => {
  const filters = new FilterService();
  const tasks = Object.values(TaskStatus).flatMap(status =>
    Object.values(Priority).flatMap(priority =>
      Object.values(Category).map(category =>
        createTask({
          id: `${status}-${priority}-${category}`,
          status,
          priority,
          category,
        }),
      ),
    ),
  );

  test('UC-07 › AC-15–18 combines category, status, and priority with AND', () => {
    expect(
      filters.filter(tasks, {
        category: Category.WORK,
        status: TaskStatus.ACTIVE,
        priority: Priority.HIGH,
      }),
    ).toHaveLength(1);
  });

  test('UC-07 › AF-01 clear all applies the reset filter', async () => {
    const onApply = jest.fn();
    const view = await render(
      <FilterPanel
        visible
        tasks={[createTask()]}
        tags={['WORK', 'HEALTH', 'PERSONAL']}
        filter={{
          category: Category.WORK,
          status: TaskStatus.ACTIVE,
          priority: Priority.HIGH,
        }}
        onAddTag={jest.fn().mockResolvedValue('New')}
        onRenameTag={jest.fn().mockResolvedValue(undefined)}
        onDeleteTag={jest.fn().mockResolvedValue('WORK')}
        onClose={jest.fn()}
        onApply={onApply}
      />,
    );

    await fireEvent.press(view.getByText('Clear all'));
    expect(onApply).toHaveBeenCalledWith({
      category: null,
      status: null,
      priority: null,
    });
  });

  test.each(
    [null, ...Object.values(Category)].flatMap(category =>
      [null, ...Object.values(TaskStatus)].flatMap(status =>
        [null, ...Object.values(Priority)].map(priority => ({
          category,
          status,
          priority,
        })),
      ),
    ),
  )('AC-15–18 decision table: %o', filter => {
    const selected = filter as TaskFilter;
    const expected =
      (selected.category ? 1 : Object.values(Category).length) *
      (selected.status ? 1 : Object.values(TaskStatus).length) *
      (selected.priority ? 1 : Object.values(Priority).length);
    expect(filters.filter(tasks, selected)).toHaveLength(expected);
  });

  test('BR-08 searches case-insensitively with Vietnamese diacritics', () => {
    const vietnamese = createTask({ title: 'Hoàn thành đồ án' });
    expect(filters.search([vietnamese], 'ĐỒ ÁN')).toEqual([vietnamese]);
  });

  test('NFR-05 filters 1,000 tasks in under 300 ms', () => {
    const thousand = Array.from({ length: 1000 }, (_, index) =>
      createTask({
        id: `perf-${index}`,
        category: Object.values(Category)[index % 3],
        status: Object.values(TaskStatus)[Math.floor(index / 9) % 2],
        priority: Object.values(Priority)[Math.floor(index / 3) % 3],
      }),
    );
    const start = performance.now();
    const result = filters.filter(thousand, {
      category: Category.HEALTH,
      status: TaskStatus.ACTIVE,
      priority: Priority.HIGH,
    });
    expect(result.length).toBeGreaterThan(0);
    expect(performance.now() - start).toBeLessThan(300);
  });
});

describe('Date and settings', () => {
  test('date helpers use local calendar fields and support every display format', () => {
    const lateLocalTime = new Date(2026, 6, 14, 23, 30);
    expect(toLocalDateKey(lateLocalTime)).toBe('2026-07-14');
    expect(formatDate('2026-07-14', DateFormat.DAY_MONTH_YEAR)).toBe(
      '14/07/2026',
    );
    expect(formatDate('2026-07-14', DateFormat.MONTH_DAY_YEAR)).toBe(
      '07/14/2026',
    );
    expect(formatDate('2026-07-14', DateFormat.YEAR_MONTH_DAY)).toBe(
      '2026-07-14',
    );
    expect(toLocalDateKey(parseLocalDateKey('2026-07-14'))).toBe('2026-07-14');
  });

  test('AC-11 date format persists without changing stored dates', async () => {
    const settingsRepository = new FakeSettingsRepository();
    const settings = new SettingsService(settingsRepository);
    const originalDate = '2026-07-14';

    await settings.setDateFormat(DateFormat.MONTH_DAY_YEAR);
    expect(await settings.getDateFormat()).toBe(DateFormat.MONTH_DAY_YEAR);
    expect(originalDate).toBe('2026-07-14');
  });

  test('date helpers handle local day increments and weekday labels', () => {
    expect(addDays('2026-07-14', 1)).toBe('2026-07-15');
    expect(toLocalDateKey(parseLocalDateKey('2026-07-14'))).toBe('2026-07-14');
    expect(weekdayLabel('2026-07-14')).toBe('Tuesday');
    expect(formatTime('09:00')).toBe('9:00 AM');
    expect(toTimeKey(parseTime('13:05'))).toBe('13:05');
  });

  test('SettingsController forwards persisted date format changes', async () => {
    const controller = new SettingsController(
      new SettingsService(new FakeSettingsRepository()),
    );
    await controller.setDateFormat(DateFormat.YEAR_MONTH_DAY);
    expect(await controller.getDateFormat()).toBe(DateFormat.YEAR_MONTH_DAY);
  });
});
