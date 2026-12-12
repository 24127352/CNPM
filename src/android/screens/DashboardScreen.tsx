import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DashboardController } from '../controllers/DashboardController';
import { SettingsController } from '../controllers/SettingsController';
import { TagController } from '../controllers/TagController';
import { TaskController } from '../controllers/TaskController';
import { ConfirmDeleteDialog } from '../components/ConfirmDeleteDialog';
import { CategoryChips } from '../components/CategoryChips';
import { DateStrip } from '../components/DateStrip';
import { FilterPanel } from '../components/FilterPanel';
import { ProgressBarView } from '../components/ProgressBarView';
import { SettingsSheet } from '../components/SettingsSheet';
import { TaskFormDialog } from '../components/TaskFormDialog';
import { TaskListView } from '../components/TaskListView';
import { DateFormat, TaskCategory, TaskStatus } from '../models/enums';
import { EMPTY_FILTER, TaskFilter } from '../models/TaskFilter';
import { Task } from '../models/Task';
import { TaskInput } from '../models/TaskInput';
import { FilterService } from '../services/FilterService';
import { ProgressService } from '../services/ProgressService';
import { colors } from '../theme/colors';
import {
  formatDate,
  getToday,
  parseLocalDateKey,
  toLocalDateKey,
  weekdayLabel,
} from '../utils/date';

interface DashboardScreenProps {
  tasksController: TaskController;
  dashboardController: DashboardController;
  settingsController: SettingsController;
  tagController: TagController;
}

export function DashboardScreen({
  tasksController,
  dashboardController,
  settingsController,
  tagController,
}: DashboardScreenProps) {
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [dayTasks, setDayTasks] = useState<Task[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [markedDates, setMarkedDates] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [filter, setFilter] = useState<TaskFilter>(EMPTY_FILTER);
  const [search, setSearch] = useState('');
  const [dateFormat, setDateFormat] = useState(DateFormat.DAY_MONTH_YEAR);
  const [formTask, setFormTask] = useState<Task | null>(null);
  const [formVisible, setFormVisible] = useState(false);
  const [deleteTask, setDeleteTask] = useState<Task | null>(null);
  const [filterVisible, setFilterVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  const selectionMode = selectedTaskIds.length > 0;

  const refresh = useCallback(
    async (date = selectedDate) => {
      const [day, all, marked] = await Promise.all([
        dashboardController.loadDay(date),
        dashboardController.loadAll(),
        dashboardController.datesWithTasks(),
      ]);
      setDayTasks(day);
      setAllTasks(all);
      setMarkedDates(marked);
    },
    [dashboardController, selectedDate],
  );
  const refreshTags = useCallback(async () => {
    setTags(await tagController.getTags());
  }, [tagController]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [format] = await Promise.all([
          settingsController.getDateFormat(),
          refresh(selectedDate),
          refreshTags(),
        ]);
        if (active) setDateFormat(format);
      } catch (loadError) {
        if (active)
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Unable to load tasks',
          );
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [refresh, refreshTags, selectedDate, settingsController]);

  const progress = useMemo(
    () => new ProgressService().calculate(selectedDate, dayTasks),
    [selectedDate, dayTasks],
  );
  const displayedTasks = useMemo(() => {
    const filterService = new FilterService();
    const source = search.trim() ? allTasks : dayTasks;
    return filterService.search(filterService.filter(source, filter), search);
  }, [allTasks, dayTasks, filter, search]);
  const activeCount = dayTasks.filter(
    task => task.status === TaskStatus.ACTIVE,
  ).length;
  const today = selectedDate === getToday();
  const heading = today ? 'Today' : formatDate(selectedDate, dateFormat);

  const runAction = async (action: () => Promise<void>) => {
    setError('');
    try {
      await action();
      await refresh();
    } catch (actionError) {
      setError(
        actionError instanceof Error
          ? actionError.message
          : 'Something went wrong',
      );
    }
  };

  const submitTask = async (input: TaskInput) => {
    const savedTask = formTask
      ? await tasksController.updateTask(formTask.id, input)
      : await tasksController.createTask(input);
    setSelectedDate(savedTask.date);
    setFilter(EMPTY_FILTER);
    setSearch('');
    await refresh(savedTask.date);
  };

  const addTag = async (name: string) => {
    const added = await tagController.addTag(name);
    await refreshTags();
    return added;
  };

  const renameTag = async (currentName: string, nextName: string) => {
    await tagController.renameTag(currentName, nextName);
    await Promise.all([refreshTags(), refresh()]);
    setFilter(current =>
      current.category === currentName
        ? { ...current, category: nextName }
        : current,
    );
  };

  const deleteTag = async (name: string) => {
    const fallback = await tagController.deleteTag(name);
    await Promise.all([refreshTags(), refresh()]);
    setFilter(current =>
      current.category === name ? { ...current, category: null } : current,
    );
    return fallback;
  };

  const confirmDelete = async () => {
    if (!deleteTask) return;
    setError('');
    try {
      await tasksController.deleteTask(deleteTask.id);
      setDeleteTask(null);
      await refresh();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : 'Unable to delete this task',
      );
    }
  };

  const toggleTaskSelection = (task: Task) => {
    setSelectedTaskIds(current =>
      current.includes(task.id)
        ? current.filter(id => id !== task.id)
        : [...current, task.id],
    );
  };

  const deleteSelectedTasks = () => {
    Alert.alert(
      'Delete selected tasks?',
      `${selectedTaskIds.length} tasks will be permanently deleted.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void runAction(async () => {
              await tasksController.deleteTasks(selectedTaskIds);
              setSelectedTaskIds([]);
            });
          },
        },
      ],
    );
  };

  const handleDateChange = (event: DateTimePickerEvent, value?: Date) => {
    setDatePickerVisible(false);
    if (event.type === 'set' && value) {
      setSelectedDate(toLocalDateKey(value));
      setFilter(EMPTY_FILTER);
      setSearch('');
    }
  };

  const handleDateFormatChange = async (format: DateFormat) => {
    setError('');
    try {
      await settingsController.setDateFormat(format);
      setDateFormat(format);
    } catch (settingsError) {
      setError(
        settingsError instanceof Error
          ? settingsError.message
          : 'Unable to update the date format',
      );
    }
  };

  const selectCategory = (category: TaskCategory | null) => {
    setFilter(current => ({ ...current, category }));
  };

  const listHeader = (
    <View>
      <View className="mb-4 flex-row items-center justify-between">
        <View>
          <Text className="text-xs font-bold uppercase tracking-[2px] text-muted">
            {weekdayLabel(selectedDate)}
          </Text>
          <Text className="mt-1 text-3xl font-bold text-ink">
            {heading}
            <Text className="text-2xl font-normal text-muted">
              {' '}
              · {formatDate(selectedDate, dateFormat)}
            </Text>
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Settings"
          onPress={() => setSettingsVisible(true)}
          className="h-12 w-12 items-center justify-center rounded-full border border-border bg-white focus:border-2 focus:border-primary"
        >
          <MaterialCommunityIcons
            name="cog-outline"
            size={24}
            color={colors.ink}
          />
        </Pressable>
      </View>

      <ProgressBarView progress={progress} />

      <DateStrip
        selectedDate={selectedDate}
        markedDates={markedDates}
        dateFormat={dateFormat}
        onSelect={date => setSelectedDate(date)}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => setDatePickerVisible(true)}
        className="mt-2 min-h-11 justify-center focus:rounded-lg focus:bg-purple-50"
      >
        <Text className="font-semibold text-primary">Choose any date</Text>
      </Pressable>

      <View className="mb-3 mt-4 flex-row items-center justify-between">
        <Text className="text-lg font-bold text-ink">
          Your plan · {activeCount} tasks left
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => setFilterVisible(true)}
          className="min-h-12 flex-row items-center gap-2 rounded-xl bg-white px-3 focus:border-2 focus:border-primary"
        >
          <MaterialCommunityIcons
            name="filter-variant"
            size={19}
            color={colors.ink}
          />
          <Text className="font-semibold text-ink">Filter</Text>
        </Pressable>
      </View>

      <TextInput
        accessibilityLabel="Search tasks"
        value={search}
        onChangeText={setSearch}
        placeholder="Search tasks..."
        className="mb-3 rounded-xl border border-gray-300 bg-white px-4 py-3 focus:border-2 focus:border-primary"
      />
      <CategoryChips
        tags={tags}
        selected={filter.category}
        onSelect={selectCategory}
      />
      {error ? (
        <Text
          accessibilityRole="alert"
          className="mb-3 rounded-xl bg-red-50 p-3 text-red-800"
        >
          {error}
        </Text>
      ) : null}
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-canvas">
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <TaskListView
        tasks={displayedTasks}
        header={listHeader}
        emptyText={
          search.trim()
            ? 'No matching tasks'
            : 'No tasks scheduled for this day'
        }
        showDate={Boolean(search.trim())}
        dateFormat={dateFormat}
        onToggle={task =>
          void runAction(async () => {
            await tasksController.toggleStatus(task.id);
          })
        }
        selectionMode={selectionMode}
        selectedTaskIds={selectedTaskIds}
        onLongPress={toggleTaskSelection}
        onSelect={toggleTaskSelection}
        onEdit={task => {
          setFormTask(task);
          setFormVisible(true);
        }}
        onDelete={setDeleteTask}
      />
      {selectionMode ? (
        <View className="absolute bottom-7 left-5 right-5 flex-row gap-3">
          <Pressable
            accessibilityRole="button"
            onPress={() => setSelectedTaskIds([])}
            className="min-h-14 flex-1 items-center justify-center rounded-full border border-border bg-white"
          >
            <Text className="font-bold text-ink">Cancel</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delete ${selectedTaskIds.length} selected tasks`}
            onPress={deleteSelectedTasks}
            className="min-h-14 flex-1 flex-row items-center justify-center rounded-full bg-primary"
          >
            <MaterialCommunityIcons
              name="trash-can-outline"
              size={20}
              color="white"
            />
            <Text className="ml-2 font-bold text-white">
              Delete ({selectedTaskIds.length})
            </Text>
          </Pressable>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setFormTask(null);
            setFormVisible(true);
          }}
          className="absolute bottom-7 right-5 min-h-14 flex-row items-center justify-center rounded-full bg-primary px-6 shadow-lg focus:border-2 focus:border-ink"
        >
          <MaterialCommunityIcons name="plus" size={22} color="white" />
          <Text className="ml-1 font-bold text-white">Add task</Text>
        </Pressable>
      )}
      <TaskFormDialog
        key={`${formVisible}-${formTask?.id ?? 'new'}`}
        visible={formVisible}
        task={formTask}
        tags={tags}
        dateFormat={dateFormat}
        onAddTag={addTag}
        onRenameTag={renameTag}
        onDeleteTag={deleteTag}
        onClose={() => {
          setFormVisible(false);
          setFormTask(null);
        }}
        onSubmit={submitTask}
      />
      <FilterPanel
        visible={filterVisible}
        tasks={dayTasks}
        tags={tags}
        filter={filter}
        onAddTag={addTag}
        onRenameTag={renameTag}
        onDeleteTag={deleteTag}
        onClose={() => setFilterVisible(false)}
        onApply={nextFilter => {
          setFilter(nextFilter);
          setFilterVisible(false);
        }}
      />
      <SettingsSheet
        visible={settingsVisible}
        dateFormat={dateFormat}
        onClose={() => setSettingsVisible(false)}
        onDateFormatChange={format => void handleDateFormatChange(format)}
      />
      <ConfirmDeleteDialog
        task={deleteTask}
        onCancel={() => setDeleteTask(null)}
        onConfirm={() => void confirmDelete()}
      />
      {datePickerVisible ? (
        <DateTimePicker
          value={parseLocalDateKey(selectedDate)}
          mode="date"
          display="default"
          onChange={handleDateChange}
        />
      ) : null}
    </SafeAreaView>
  );
}
