import { Modal, Pressable, Text, View } from 'react-native';
import { Task } from '../models/Task';

interface ConfirmDeleteDialogProps {
  task: Task | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteDialog({
  task,
  onCancel,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  return (
    <Modal
      visible={task !== null}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View className="flex-1 items-center justify-center bg-black/40 px-6">
        <View className="w-full rounded-2xl bg-white p-5">
          <Text className="text-lg font-bold text-ink">Delete this task?</Text>
          <Text className="mt-3 text-base font-semibold text-ink">
            {task?.title}
          </Text>
          <Text className="mt-2 text-sm text-muted">
            This deletion is permanent.
          </Text>
          <View className="mt-5 flex-row justify-end gap-3">
            <Pressable
              accessibilityRole="button"
              onPress={onCancel}
              className="min-h-12 items-center justify-center rounded-xl border border-gray-300 px-5"
            >
              <Text className="font-semibold text-ink">Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onConfirm}
              className="min-h-12 items-center justify-center rounded-xl bg-red-700 px-5"
            >
              <Text className="font-bold text-white">Delete</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
