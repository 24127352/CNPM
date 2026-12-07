export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';
export type Category = 'WORK' | 'HEALTH' | 'PERSONAL';
export type TaskStatus = 'ACTIVE' | 'COMPLETED';
export type ChangeType = 'CREATE' | 'UPDATE' | 'DELETE';
export type AppSettingKey = 'date_format' | 'last_synced_at';
export type DateFormat =
  | 'DD-MM-YYYY'
  | 'MM-DD-YYYY'
  | 'YYYY-MM-DD'
  | 'DD/MM/YYYY'
  | 'MM/DD/YYYY'
  | 'YYYY/MM/DD';

export const DEFAULT_PRIORITY: Priority = 'MEDIUM';
export const PRIORITY_COLORS: Record<Priority, string> = {
  HIGH: 'Red',
  MEDIUM: 'Yellow',
  LOW: 'Green',
};

export const DEFAULT_CATEGORY: Category = 'WORK';
export const DEFAULT_TASK_STATUS: TaskStatus = 'ACTIVE';

export const DEFAULT_DATE_FORMAT: DateFormat = 'DD-MM-YYYY';
export const SUPPORTED_DATE_FORMATS: readonly DateFormat[] = [
  'DD-MM-YYYY',
  'MM-DD-YYYY',
  'YYYY-MM-DD',
  'DD/MM/YYYY',
  'MM/DD/YYYY',
  'YYYY/MM/DD',
];

export const TASK_TITLE_MIN_LENGTH = 1;
export const TASK_TITLE_MAX_LENGTH = 100;
export const TASK_DESCRIPTION_MAX_LENGTH = 500;
export const TASK_DATE_FORMAT = 'YYYY-MM-DD';

export const SHARED_CONTRACT_VERSION = '1.0.0';
