import { useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, Text, TextInput, View } from 'react-native';
import { colors } from '../theme/colors';

interface TagManagerPanelProps {
  tags: string[];
  onAdd: (name: string) => Promise<string>;
  onRename: (currentName: string, nextName: string) => Promise<void>;
  onDelete: (name: string) => Promise<string>;
  onTagAdded?: (name: string) => void;
  onTagRenamed?: (currentName: string, nextName: string) => void;
  onTagDeleted?: (name: string, fallback: string) => void;
  onDone: () => void;
}

export function TagManagerPanel({
  tags,
  onAdd,
  onRename,
  onDelete,
  onTagAdded,
  onTagRenamed,
  onTagDeleted,
  onDone,
}: TagManagerPanelProps) {
  const [drafts, setDrafts] = useState(tags);
  const [newName, setNewName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (action: () => Promise<void>) => {
    setError('');
    setBusy(true);
    try {
      await action();
    } catch (actionError) {
      setError(
        actionError instanceof Error
          ? actionError.message
          : 'Unable to update tags',
      );
    } finally {
      setBusy(false);
    }
  };

  const addTag = () => {
    void run(async () => {
      const added = await onAdd(newName);
      setNewName('');
      onTagAdded?.(added);
    });
  };

  const save = () => {
    void run(async () => {
      for (let index = 0; index < tags.length; index += 1) {
        const nextName = drafts[index].trim();
        if (nextName !== tags[index]) {
          await onRename(tags[index], nextName);
          onTagRenamed?.(tags[index], nextName);
        }
      }
      onDone();
    });
  };

  const remove = (name: string) => {
    void run(async () => {
      const fallback = await onDelete(name);
      onTagDeleted?.(name, fallback);
    });
  };

  return (
    <View>
      <Text className="mb-4 text-sm text-muted">
        Rename a tag below or remove it from this list.
      </Text>
      <View className="gap-2">
        {tags.map((tag, index) => (
          <View key={tag} className="flex-row items-center gap-2">
            <View
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: colors.primary }}
            />
            <TextInput
              accessibilityLabel={`Tag name: ${tag}`}
              value={drafts[index]}
              onChangeText={value =>
                setDrafts(current =>
                  current.map((draft, draftIndex) =>
                    draftIndex === index ? value : draft,
                  ),
                )
              }
              maxLength={30}
              className="min-h-12 flex-1 rounded-xl border border-border bg-white px-3 text-ink"
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Delete ${tag} tag`}
              disabled={busy || tags.length < 2}
              onPress={() => remove(tag)}
              className="h-11 w-11 items-center justify-center rounded-full disabled:opacity-40"
            >
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={20}
                color={colors.danger}
              />
            </Pressable>
          </View>
        ))}
      </View>

      <View className="mt-4 flex-row items-center gap-2">
        <TextInput
          accessibilityLabel="New tag name"
          value={newName}
          onChangeText={setNewName}
          maxLength={30}
          placeholder="New tag name"
          className="min-h-12 flex-1 rounded-xl border border-border bg-white px-3 text-ink"
        />
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={addTag}
          className="h-11 w-11 items-center justify-center rounded-full bg-primary disabled:opacity-50"
        >
          <MaterialCommunityIcons name="plus" size={23} color="white" />
        </Pressable>
      </View>
      {error ? (
        <Text accessibilityRole="alert" className="mt-2 text-sm text-red-700">
          {error}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={save}
        className="mt-5 min-h-12 items-center justify-center rounded-xl bg-primary disabled:opacity-50"
      >
        <Text className="font-bold text-white">Done</Text>
      </Pressable>
    </View>
  );
}
