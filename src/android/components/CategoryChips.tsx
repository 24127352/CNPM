import { Pressable, Text, View } from 'react-native';
import { TaskCategory } from '../models/enums';
import { formatCategoryName } from '../utils/category';

interface CategoryChipsProps {
  tags: string[];
  selected: TaskCategory | null;
  onSelect: (category: TaskCategory | null) => void;
}

export function CategoryChips({
  tags,
  selected,
  onSelect,
}: CategoryChipsProps) {
  const options = [
    { label: 'All', value: null },
    ...tags.map(tag => ({ label: formatCategoryName(tag), value: tag })),
  ];
  return (
    <View className="mb-3 flex-row flex-wrap gap-2">
      {options.map(option => {
        const isSelected = selected === option.value;
        return (
          <Pressable
            key={option.label}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(option.value)}
            className={`min-h-11 justify-center rounded-full border px-4 ${
              isSelected
                ? 'border-2 border-primary bg-purple-50'
                : 'border-gray-300 bg-white'
            } focus:border-2 focus:border-primary`}
          >
            <Text className="text-sm font-semibold text-ink">
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
