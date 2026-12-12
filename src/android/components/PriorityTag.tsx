import { Text, View } from 'react-native';
import { Priority } from '../models/enums';
import { colors } from '../theme/colors';

const priorityDisplay: Record<Priority, { label: string; color: string }> = {
  [Priority.HIGH]: {
    label: 'High',
    color: colors.high,
  },
  [Priority.MEDIUM]: {
    label: 'Medium',
    color: colors.medium,
  },
  [Priority.LOW]: {
    label: 'Low',
    color: colors.low,
  },
};

export function PriorityTag({ priority }: { priority: Priority }) {
  const display = priorityDisplay[priority];
  return (
    <View className="flex-row items-center">
      <View
        className="mr-2 h-2.5 w-2.5 rounded-full"
        style={{ backgroundColor: display.color }}
      />
      <Text style={{ color: display.color }} className="text-sm font-bold">
        {display.label}
      </Text>
    </View>
  );
}
