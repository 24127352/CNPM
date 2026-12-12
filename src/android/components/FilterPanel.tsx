import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Priority, TaskStatus } from '../models/enums';
import { TaskFilter } from '../models/TaskFilter';
import { Task } from '../models/Task';
import { formatCategoryName } from '../utils/category';
import { FilterService } from '../services/FilterService';
import { BottomSheet } from './BottomSheet';
import { PriorityTag } from './PriorityTag';
import { TagManagerPanel } from './TagManagerPanel';

interface FilterPanelProps {
  visible: boolean;
  tasks: Task[];
  tags: string[];
  filter: TaskFilter;
  onAddTag: (name: string) => Promise<string>;
  onRenameTag: (currentName: string, nextName: string) => Promise<void>;
  onDeleteTag: (name: string) => Promise<string>;
  onClose: () => void;
  onApply: (filter: TaskFilter) => void;
}

const statusOptions = [
  { label: 'All', value: null },
  { label: 'Open', value: TaskStatus.ACTIVE },
  { label: 'Completed', value: TaskStatus.COMPLETED },
] as const;
const priorityOptions = [
  { label: 'All', value: null },
  { label: 'High', value: Priority.HIGH },
  { label: 'Medium', value: Priority.MEDIUM },
  { label: 'Low', value: Priority.LOW },
] as const;

export function FilterPanel({
  visible,
  tasks,
  tags,
  filter,
  onAddTag,
  onRenameTag,
  onDeleteTag,
  onClose,
  onApply,
}: FilterPanelProps) {
  const [draft, setDraft] = useState(filter);
  const [manageTags, setManageTags] = useState(false);
  const filterService = new FilterService();
  const previewCount = filterService.filter(tasks, draft).length;
  const categoryOptions = [
    { label: 'All', value: null },
    ...tags.map(tag => ({ label: formatCategoryName(tag), value: tag })),
  ];

  const applyAll = () => {
    const empty = { category: null, status: null, priority: null };
    setDraft(empty);
    onApply(empty);
  };

  return (
    <BottomSheet
      visible={visible}
      title={manageTags ? 'Manage tags' : 'Filter Tasks'}
      onClose={() => {
        if (manageTags) setManageTags(false);
        else {
          setDraft(filter);
          onClose();
        }
      }}
    >
      <ScrollView>
        {manageTags ? (
          <TagManagerPanel
            key={tags.join('\u001f')}
            tags={tags}
            onAdd={onAddTag}
            onRename={onRenameTag}
            onDelete={onDeleteTag}
            onTagRenamed={(currentName, nextName) =>
              setDraft(current => ({
                ...current,
                category:
                  current.category === currentName
                    ? nextName
                    : current.category,
              }))
            }
            onTagDeleted={name =>
              setDraft(current => ({
                ...current,
                category: current.category === name ? null : current.category,
              }))
            }
            onDone={() => setManageTags(false)}
          />
        ) : (
          <>
            <View className="mb-2 flex-row items-center justify-between">
              <Text className="font-semibold text-ink">Category</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setManageTags(true)}
                className="min-h-11 justify-center"
              >
                <Text className="font-semibold text-primary">Manage tags</Text>
              </Pressable>
            </View>
            <OptionGroup
              title=""
              selected={draft.category}
              options={categoryOptions}
              onSelect={category =>
                setDraft(current => ({ ...current, category }))
              }
            />
            <OptionGroup
              title="Status"
              selected={draft.status}
              options={statusOptions}
              onSelect={status => setDraft(current => ({ ...current, status }))}
            />
            <Text className="mb-2 mt-4 font-semibold text-ink">Priority</Text>
            <View className="mb-3 flex-row flex-wrap gap-2">
              {priorityOptions.map(option => {
                const selected = draft.priority === option.value;
                return (
                  <Pressable
                    key={option.label}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() =>
                      setDraft(current => ({
                        ...current,
                        priority: option.value,
                      }))
                    }
                    className={`min-h-12 flex-row items-center justify-center rounded-full border px-4 ${
                      selected
                        ? 'border-2 border-primary bg-purple-50'
                        : 'border-gray-300'
                    } focus:border-2 focus:border-primary`}
                  >
                    {option.value ? (
                      <PriorityTag priority={option.value} />
                    ) : (
                      <Text>{option.label}</Text>
                    )}
                  </Pressable>
                );
              })}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={applyAll}
              className="mb-3 min-h-12 items-center justify-center"
            >
              <Text className="font-semibold text-primary">Clear all</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => onApply(draft)}
              className="min-h-12 items-center justify-center rounded-xl bg-primary"
            >
              <Text className="font-bold text-white">
                Show {previewCount} tasks
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </BottomSheet>
  );
}

interface OptionGroupProps<T extends string> {
  title: string;
  selected: T | null;
  options: readonly { label: string; value: T | null }[];
  onSelect: (value: T | null) => void;
}

function OptionGroup<T extends string>({
  title,
  selected,
  options,
  onSelect,
}: OptionGroupProps<T>) {
  return (
    <>
      {title ? (
        <Text className="mb-2 font-semibold text-ink">{title}</Text>
      ) : null}
      <View className="mb-3 flex-row flex-wrap gap-2">
        {options.map(option => {
          const isSelected = selected === option.value;
          return (
            <Pressable
              key={option.label}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect(option.value)}
              className={`min-h-12 justify-center rounded-full border px-4 ${
                isSelected
                  ? 'border-2 border-primary bg-purple-50'
                  : 'border-gray-300'
              } focus:border-2 focus:border-primary`}
            >
              <Text className="text-sm font-medium text-ink">
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}
