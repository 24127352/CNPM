import { ReactNode } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { colors } from '../theme/colors';

interface BottomSheetProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function BottomSheet({
  visible,
  title,
  onClose,
  children,
}: BottomSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View className="flex-1 justify-end bg-black/40">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          className="absolute inset-0"
        />
        <View className="max-h-[92%] rounded-t-[28px] bg-canvas px-5 pb-8 pt-3">
          <View className="mb-4 h-1 w-10 self-center rounded-full bg-gray-300" />
          <View className="mb-5 flex-row items-center justify-between">
            <Text className="text-xl font-bold text-ink">{title}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              className="h-12 w-12 items-center justify-center rounded-full focus:bg-gray-100"
            >
              <Text style={{ color: colors.muted, fontSize: 24 }}>×</Text>
            </Pressable>
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}
