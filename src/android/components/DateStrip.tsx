import { ScrollView, Text, Pressable, View } from 'react-native';
import { addDays, formatDate, parseLocalDateKey } from '../utils/date';
import { DateFormat } from '../models/enums';
import { colors } from '../theme/colors';

interface DateStripProps {
  selectedDate: string;
  markedDates: string[];
  dateFormat: DateFormat;
  onSelect: (date: string) => void;
}

export function DateStrip({
  selectedDate,
  markedDates,
  dateFormat,
  onSelect,
}: DateStripProps) {
  const days = Array.from({ length: 61 }, (_, index) =>
    addDays(selectedDate, index - 30),
  );
  const marked = new Set(markedDates);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="mt-4"
      contentContainerStyle={{ paddingRight: 20 }}
    >
      {days.map(date => {
        const selected = date === selectedDate;
        const localDate = parseLocalDateKey(date);
        const weekday = localDate.toLocaleDateString('en-US', {
          weekday: 'short',
        });
        const day = localDate.getDate();
        return (
          <Pressable
            key={date}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={formatDate(date, dateFormat)}
            onPress={() => onSelect(date)}
            className={`mr-2 h-[76px] w-[56px] items-center justify-center rounded-2xl border ${
              selected
                ? 'border-primary bg-primary'
                : 'border-gray-200 bg-white'
            } focus:border-2 focus:border-primary`}
          >
            <Text
              className={`text-xs ${selected ? 'text-white' : 'text-muted'}`}
            >
              {weekday}
            </Text>
            <Text
              className={`mt-1 text-base font-bold ${
                selected ? 'text-white' : 'text-ink'
              }`}
            >
              {day}
            </Text>
            <View
              className="mt-1 h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: marked.has(date)
                  ? selected
                    ? '#FFFFFF'
                    : colors.primary
                  : 'transparent',
              }}
            />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
