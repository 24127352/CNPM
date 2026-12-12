import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Category, DateFormat, Priority, TaskCategory } from '../models/enums';
import { Task } from '../models/Task';
import { TaskInput } from '../models/TaskInput';
import { TaskValidator, TaskValidationErrors } from '../services/TaskValidator';
import { colors } from '../theme/colors';
import { formatCategoryName } from '../utils/category';
import {
  formatDate,
  formatTime,
  getToday,
  parseLocalDateKey,
  parseTime,
  toLocalDateKey,
  toTimeKey,
} from '../utils/date';
import { BottomSheet } from './BottomSheet';
import { PriorityTag } from './PriorityTag';
import { TagManagerPanel } from './TagManagerPanel';

interface TaskFormDialogProps {
  visible: boolean;
  task: Task | null;
  tags: string[];
  dateFormat: DateFormat;
  onAddTag: (name: string) => Promise<string>;
  onRenameTag: (currentName: string, nextName: string) => Promise<void>;
  onDeleteTag: (name: string) => Promise<string>;
  onClose: () => void;
  onSubmit: (input: TaskInput) => Promise<void>;
}

const priorities = [Priority.HIGH, Priority.MEDIUM, Priority.LOW];

export function TaskFormDialog({
  visible,
  task,
  tags,
  dateFormat,
  onAddTag,
  onRenameTag,
  onDeleteTag,
  onClose,
  onSubmit,
}: TaskFormDialogProps) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [date, setDate] = useState(task?.date ?? getToday());
  const [time, setTime] = useState(task?.time ?? '09:00');
  const [category, setCategory] = useState<TaskCategory>(
    task?.category ?? tags[0] ?? Category.WORK,
  );
  const [priority, setPriority] = useState<Priority>(
    task?.priority ?? Priority.MEDIUM,
  );
  const [errors, setErrors] = useState<TaskValidationErrors>({});
  const [pickerVisible, setPickerVisible] = useState(false);
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const [categoryPickerVisible, setCategoryPickerVisible] = useState(false);
  const [manageTags, setManageTags] = useState(false);
  const [saveError, setSaveError] = useState('');
  const validator = new TaskValidator();

  const handleSubmit = async () => {
    const input: TaskInput = {
      title,
      description,
      date,
      time,
      category,
      priority,
    };
    const validationErrors = validator.validate(input);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    try {
      await onSubmit(input);
      onClose();
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : 'Unable to save this task',
      );
    }
  };

  const handleDateChange = (event: DateTimePickerEvent, value?: Date) => {
    setPickerVisible(false);
    if (event.type === 'set' && value) setDate(toLocalDateKey(value));
  };

  const handleTimeChange = (event: DateTimePickerEvent, value?: Date) => {
    setTimePickerVisible(false);
    if (event.type === 'set' && value) setTime(toTimeKey(value));
  };

  const closeSheet = () => {
    if (manageTags) setManageTags(false);
    else onClose();
  };

  return (
    <BottomSheet
      visible={visible}
      title={manageTags ? 'Manage tags' : task ? 'Edit task' : 'New task'}
      onClose={closeSheet}
    >
      {manageTags ? (
        <TagManagerPanel
          key={tags.join('\u001f')}
          tags={tags}
          onAdd={onAddTag}
          onRename={onRenameTag}
          onDelete={onDeleteTag}
          onTagAdded={setCategory}
          onTagRenamed={(currentName, nextName) => {
            if (category === currentName) setCategory(nextName);
          }}
          onTagDeleted={(name, fallback) => {
            if (category === name) setCategory(fallback);
          }}
          onDone={() => setManageTags(false)}
        />
      ) : (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text className="mb-1 text-[11px] font-bold uppercase tracking-[2px] text-muted">
              Task details
            </Text>
            <Text className="mb-1 mt-2 font-semibold text-ink">
              Task title *
            </Text>
            <TextInput
              accessibilityLabel="Task title"
              accessibilityHint="Required, 1 to 100 characters"
              autoFocus={visible}
              value={title}
              onChangeText={setTitle}
              placeholder="What needs to be done?"
              maxLength={100}
              returnKeyType="next"
              className="rounded-xl border bg-white px-4 py-3 text-ink focus:border-2 focus:border-primary"
              style={{
                borderColor: errors.title ? colors.danger : colors.border,
              }}
            />
            {errors.title ? (
              <Text className="mt-1 text-sm text-red-700">{errors.title}</Text>
            ) : null}

            <Text className="mb-1 mt-4 font-semibold text-ink">Notes</Text>
            <TextInput
              accessibilityLabel="Notes"
              value={description}
              onChangeText={setDescription}
              placeholder="Add a helpful detail"
              maxLength={500}
              multiline
              className="min-h-20 rounded-xl border border-border bg-white px-4 py-3 text-ink focus:border-2 focus:border-primary"
            />
            {errors.description ? (
              <Text className="mt-1 text-sm text-red-700">
                {errors.description}
              </Text>
            ) : null}

            <View className="mt-4 flex-row gap-3">
              <View className="flex-1">
                <Text className="mb-1 font-semibold text-ink">Date</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Scheduled date"
                  onPress={() => setPickerVisible(true)}
                  className="min-h-12 flex-row items-center justify-between rounded-xl border border-border bg-white px-3"
                >
                  <Text className="text-sm text-ink">
                    {formatDate(date, dateFormat)}
                  </Text>
                  <MaterialCommunityIcons
                    name="calendar-blank-outline"
                    size={18}
                    color={colors.muted}
                  />
                </Pressable>
              </View>
              <View className="flex-1">
                <Text className="mb-1 font-semibold text-ink">Time</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Scheduled time"
                  onPress={() => setTimePickerVisible(true)}
                  className="min-h-12 flex-row items-center justify-between rounded-xl border border-border bg-white px-3"
                >
                  <Text className="text-sm text-ink">{formatTime(time)}</Text>
                  <MaterialCommunityIcons
                    name="clock-outline"
                    size={18}
                    color={colors.muted}
                  />
                </Pressable>
                {errors.time ? (
                  <Text className="mt-1 text-sm text-red-700">
                    {errors.time}
                  </Text>
                ) : null}
              </View>
            </View>

            <View className="mb-2 mt-4 flex-row items-center justify-between">
              <Text className="font-semibold text-ink">Category *</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setManageTags(true)}
                className="min-h-11 justify-center"
              >
                <Text className="font-semibold text-primary">Manage tags</Text>
              </Pressable>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Select category"
              accessibilityState={{ expanded: categoryPickerVisible }}
              onPress={() => setCategoryPickerVisible(current => !current)}
              className="min-h-12 flex-row items-center justify-between rounded-xl border border-border bg-white px-4"
            >
              <Text className="text-ink">{formatCategoryName(category)}</Text>
              <MaterialCommunityIcons
                name={categoryPickerVisible ? 'chevron-up' : 'chevron-down'}
                size={21}
                color={colors.muted}
              />
            </Pressable>
            {categoryPickerVisible ? (
              <View className="mt-1 rounded-xl border border-border bg-white p-2">
                {tags.map(option => (
                  <Pressable
                    key={option}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: category === option }}
                    onPress={() => {
                      setCategory(option);
                      setCategoryPickerVisible(false);
                    }}
                    className="min-h-11 justify-center rounded-lg px-3"
                  >
                    <Text className="text-ink">
                      {formatCategoryName(option)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
            {errors.category ? (
              <Text className="mt-1 text-sm text-red-700">
                {errors.category}
              </Text>
            ) : null}

            <Text className="mb-2 mt-4 font-semibold text-ink">Priority</Text>
            <View className="flex-row gap-2">
              {priorities.map(option => (
                <Pressable
                  key={option}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: priority === option }}
                  onPress={() => setPriority(option)}
                  className={`min-h-12 flex-1 items-center justify-center rounded-xl border ${
                    priority === option
                      ? 'border-2 border-primary bg-purple-50'
                      : 'border-border bg-white'
                  } focus:border-2 focus:border-primary`}
                >
                  <PriorityTag priority={option} />
                </Pressable>
              ))}
            </View>
            {saveError ? (
              <Text
                accessibilityRole="alert"
                className="mt-3 text-sm text-red-700"
              >
                {saveError}
              </Text>
            ) : null}

            <View className="mt-6 flex-row gap-3">
              <Pressable
                accessibilityRole="button"
                onPress={onClose}
                className="min-h-12 flex-1 items-center justify-center rounded-xl border border-border bg-white"
              >
                <Text className="font-semibold text-ink">Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => void handleSubmit()}
                className="min-h-12 flex-1 items-center justify-center rounded-xl bg-primary"
              >
                <Text className="font-bold text-white">
                  {task ? 'Save changes' : 'Create task'}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
      {pickerVisible ? (
        <DateTimePicker
          value={parseLocalDateKey(date)}
          mode="date"
          display="default"
          onChange={handleDateChange}
        />
      ) : null}
      {timePickerVisible ? (
        <DateTimePicker
          value={parseTime(time)}
          mode="time"
          display="default"
          onChange={handleTimeChange}
        />
      ) : null}
    </BottomSheet>
  );
}
