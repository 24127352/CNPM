import { Text, View } from 'react-native';
import { DailyProgress } from '../models/DailyProgress';
import { colors } from '../theme/colors';

export function ProgressBarView({ progress }: { progress: DailyProgress }) {
  return (
    <View className="rounded-3xl bg-primary p-5">
      <View className="mb-3 flex-row items-center justify-between">
        <View>
          <Text className="text-xs font-bold uppercase tracking-[2px] text-white/75">
            Daily progress
          </Text>
          <Text className="mt-1 text-lg font-bold text-white">
            {progress.completed} of {progress.total} tasks completed
          </Text>
        </View>
        <Text className="text-2xl font-bold text-white">
          {progress.percent}%
        </Text>
      </View>
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: progress.percent }}
        className="h-2 overflow-hidden rounded-full"
        style={{ backgroundColor: colors.progressTrack }}
      >
        <View
          className="h-full rounded-full"
          style={{
            width: `${progress.percent}%`,
            backgroundColor: colors.progressFill,
          }}
        />
      </View>
    </View>
  );
}
