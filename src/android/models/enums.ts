export enum Priority {
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

export const Category = {
  WORK: 'WORK',
  HEALTH: 'HEALTH',
  PERSONAL: 'PERSONAL',
} as const;

export type TaskCategory = string;

export enum TaskStatus {
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
}

export enum ChangeType {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
}

export enum DateFormat {
  DAY_MONTH_YEAR = 'DD/MM/YYYY',
  MONTH_DAY_YEAR = 'MM/DD/YYYY',
  YEAR_MONTH_DAY = 'YYYY-MM-DD',
}
