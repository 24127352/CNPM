import { Pressable, Switch, Text, View } from 'react-native';
import { DateFormat } from '../models/enums';
import { colors } from '../theme/colors';
import { BottomSheet } from './BottomSheet';

interface SettingsSheetProps {
  visible: boolean;
  dateFormat: DateFormat;
  onClose: () => void;
  onDateFormatChange: (format: DateFormat) => void;
}

const formats = [
  DateFormat.DAY_MONTH_YEAR,
  DateFormat.MONTH_DAY_YEAR,
  DateFormat.YEAR_MONTH_DAY,
];

export function SettingsSheet({
  visible,
  dateFormat,
  onClose,
  onDateFormatChange,
}: SettingsSheetProps) {
  return (
    <BottomSheet visible={visible} title="Settings" onClose={onClose}>
      <Text className="mb-2 font-semibold text-ink">Date format</Text>
      {formats.map(format => (
        <Pressable
          key={format}
          accessibilityRole="radio"
          accessibilityState={{ selected: format === dateFormat }}
          onPress={() => onDateFormatChange(format)}
          className={`mb-2 min-h-12 flex-row items-center justify-between rounded-xl border px-4 ${
            format === dateFormat
              ? 'border-2 border-primary bg-purple-50'
              : 'border-border bg-white'
          } focus:border-2 focus:border-primary`}
        >
          <Text className="text-ink">{format}</Text>
          {format === dateFormat ? (
            <Text className="font-bold text-primary">Selected</Text>
          ) : null}
        </Pressable>
      ))}
      <View className="mt-5 rounded-2xl border border-border bg-white p-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-3">
            <Text className="font-semibold text-ink">Task sync</Text>
            <Text className="mt-1 text-sm text-muted">
              Tasks are currently saved on this device only.
            </Text>
          </View>
          <Switch
            accessibilityLabel="Task sync unavailable"
            value={false}
            disabled
            trackColor={{ false: colors.border }}
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: true }}
          disabled
          className="mt-3 min-h-12 items-center justify-center rounded-xl bg-gray-100"
        >
          <Text className="font-semibold text-muted">Sync unavailable</Text>
        </Pressable>
      </View>
    </BottomSheet>
  );
}
