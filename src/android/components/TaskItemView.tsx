import { memo, useRef } from 'react';
import { Pressable, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Task } from '../models/Task';
import { TaskStatus } from '../models/enums';
import { colors } from '../theme/colors';
import { formatCategoryName } from '../utils/category';
import { formatTime } from '../utils/date';
import { PriorityTag } from './PriorityTag';

interface TaskItemViewProps {
  task: Task;
  selectionMode: boolean;
  selected: boolean;
  onToggle: () => void;
  onLongPress: () => void;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
  dateLabel?: string;
}

function TaskItemViewComponent({
  task,
  selectionMode,
  selected,
  onToggle,
  onLongPress,
  onSelect,
  onEdit,
  onDelete,
  dateLabel,
}: TaskItemViewProps) {
  const longPressHandled = useRef(false);
  const completed = task.status === TaskStatus.COMPLETED;
  const category = formatCategoryName(task.category);

  const handleContentPress = () => {
    if (longPressHandled.current) {
      longPressHandled.current = false;
      return;
    }
    if (selectionMode) onSelect();
    else onEdit();
  };

  const handleContentLongPress = () => {
    longPressHandled.current = true;
    onLongPress();
  };

  return (
    <View className="mb-3 rounded-2xl border border-border bg-white p-4">
      <View className="flex-row items-start">
        {selectionMode ? (
          <Pressable
            accessibilityRole="checkbox"
            accessibilityLabel={`Select task: ${task.title}`}
            accessibilityState={{ checked: selected }}
            onPress={onSelect}
            className="mr-3 h-12 w-12 items-center justify-center rounded-full"
          >
            <MaterialCommunityIcons
              name={selected ? 'check-circle' : 'checkbox-blank-circle-outline'}
              size={28}
              color={selected ? colors.primary : colors.muted}
            />
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="checkbox"
            accessibilityLabel={`Complete task: ${task.title}`}
            accessibilityState={{ checked: completed }}
            onPress={onToggle}
            className="mr-3 h-12 w-12 items-center justify-center rounded-lg focus:bg-gray-100"
          >
            <MaterialCommunityIcons
              name={
                completed
                  ? 'checkbox-marked-circle'
                  : 'checkbox-blank-circle-outline'
              }
              size={24}
              color={completed ? colors.primary : colors.muted}
            />
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            selectionMode
              ? `Toggle task selection: ${task.title}`
              : `Edit task: ${task.title}`
          }
          accessibilityState={selectionMode ? { selected } : undefined}
          onPressIn={() => {
            longPressHandled.current = false;
          }}
          onPress={handleContentPress}
          onLongPress={selectionMode ? undefined : handleContentLongPress}
          className="flex-1 rounded-lg focus:bg-purple-50"
        >
          <Text
            className={`text-base font-semibold ${
              completed ? 'text-muted line-through' : 'text-ink'
            }`}
          >
            {task.title}
          </Text>
          {task.description ? (
            <Text className="mt-1 text-sm text-muted">{task.description}</Text>
          ) : null}
          <View className="mt-2 flex-row items-center gap-1">
            <MaterialCommunityIcons
              name="clock-outline"
              size={14}
              color={colors.muted}
            />
            <Text className="text-xs text-muted">{formatTime(task.time)}</Text>
          </View>
          {dateLabel ? (
            <Text className="mt-1 text-xs text-muted">{dateLabel}</Text>
          ) : null}
          <View className="mt-3 flex-row items-center gap-2">
            <PriorityTag priority={task.priority} />
            <Text className="text-xs text-muted">{category}</Text>
            {completed ? (
              <Text className="text-xs font-semibold text-primary">Done</Text>
            ) : null}
          </View>
        </Pressable>
        {!selectionMode ? (
          <View className="ml-1">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Edit task: ${task.title}`}
              onPress={onEdit}
              className="h-12 w-12 items-center justify-center rounded-lg focus:bg-gray-100"
            >
              <MaterialCommunityIcons
                name="pencil-outline"
                size={20}
                color={colors.muted}
              />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Delete task: ${task.title}`}
              onPress={onDelete}
              className="h-12 w-12 items-center justify-center rounded-lg focus:bg-gray-100"
            >
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={20}
                color={colors.danger}
              />
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}

export const TaskItemView = memo(TaskItemViewComponent);
