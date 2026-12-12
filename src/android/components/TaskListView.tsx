import { ReactElement } from 'react';
import { FlatList, Text } from 'react-native';
import { DateFormat } from '../models/enums';
import { Task } from '../models/Task';
import { formatDate } from '../utils/date';
import { TaskItemView } from './TaskItemView';

interface TaskListViewProps {
  tasks: Task[];
  header: ReactElement;
  emptyText: string;
  showDate: boolean;
  dateFormat: DateFormat;
  onToggle: (task: Task) => void;
  selectionMode: boolean;
  selectedTaskIds: string[];
  onLongPress: (task: Task) => void;
  onSelect: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskListView({
  tasks,
  header,
  emptyText,
  showDate,
  dateFormat,
  onToggle,
  selectionMode,
  selectedTaskIds,
  onLongPress,
  onSelect,
  onEdit,
  onDelete,
}: TaskListViewProps) {
  return (
    <FlatList
      data={tasks}
      keyExtractor={task => task.id}
      renderItem={({ item }) => (
        <TaskItemView
          task={item}
          selectionMode={selectionMode}
          selected={selectedTaskIds.includes(item.id)}
          dateLabel={showDate ? formatDate(item.date, dateFormat) : undefined}
          onToggle={() => onToggle(item)}
          onLongPress={() => onLongPress(item)}
          onSelect={() => onSelect(item)}
          onEdit={() => onEdit(item)}
          onDelete={() => onDelete(item)}
        />
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <Text className="py-12 text-center text-base text-muted">
          {emptyText}
        </Text>
      }
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 100,
      }}
      keyboardShouldPersistTaps="handled"
    />
  );
}
