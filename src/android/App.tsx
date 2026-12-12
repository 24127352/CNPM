import './global.css';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DashboardController } from './controllers/DashboardController';
import { SettingsController } from './controllers/SettingsController';
import { TagController } from './controllers/TagController';
import { TaskController } from './controllers/TaskController';
import { DashboardScreen } from './screens/DashboardScreen';
import { FilterService } from './services/FilterService';
import { SettingsService } from './services/SettingsService';
import { TaskService } from './services/TaskService';
import { TagService } from './services/TagService';
import { LocalDatabase } from './storage/LocalDatabase';
import { SqliteSettingsRepository } from './storage/SqliteSettingsRepository';
import { SqliteSyncQueueRepository } from './storage/SqliteSyncQueueRepository';
import { SqliteTaskRepository } from './storage/SqliteTaskRepository';
import { SqliteTagRepository } from './storage/SqliteTagRepository';
import { colors } from './theme/colors';

interface AppServices {
  tasks: TaskController;
  dashboard: DashboardController;
  settings: SettingsController;
  tags: TagController;
}

export default function App() {
  const [services, setServices] = useState<AppServices | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      try {
        const database = await LocalDatabase.open();
        const taskRepository = new SqliteTaskRepository(database);
        const queueRepository = new SqliteSyncQueueRepository(database);
        const tagRepository = new SqliteTagRepository(database);
        const settingsRepository = new SqliteSettingsRepository(database);
        const taskService = new TaskService(taskRepository, queueRepository);
        const nextServices = {
          tasks: new TaskController(taskService),
          dashboard: new DashboardController(
            taskRepository,
            new FilterService(),
          ),
          settings: new SettingsController(
            new SettingsService(settingsRepository),
          ),
          tags: new TagController(
            new TagService(tagRepository, taskRepository, queueRepository),
          ),
        };
        if (active) setServices(nextServices);
      } catch (initializationError) {
        if (active) {
          setError(
            initializationError instanceof Error
              ? initializationError.message
              : 'Unable to open local task storage',
          );
        }
      }
    };
    void initialize();
    return () => {
      active = false;
    };
  }, []);

  return (
    <SafeAreaProvider>
      {services ? (
        <DashboardScreen
          tasksController={services.tasks}
          dashboardController={services.dashboard}
          settingsController={services.settings}
          tagController={services.tags}
        />
      ) : (
        <View className="flex-1 items-center justify-center bg-canvas px-6">
          {error ? (
            <Text className="text-center text-red-800">{error}</Text>
          ) : (
            <>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text className="mt-3 text-muted">Loading your tasks...</Text>
            </>
          )}
        </View>
      )}
    </SafeAreaProvider>
  );
}
