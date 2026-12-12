import { TaskInput } from '../models/TaskInput';

export interface TaskValidationErrors {
  title?: string;
  description?: string;
  category?: string;
  time?: string;
}

// Realises: FR-02, BR-01, BR-05.
export class TaskValidator {
  validate(input: TaskInput): TaskValidationErrors {
    const errors: TaskValidationErrors = {};
    const title = input.title.trim();
    if (title.length < 1 || title.length > 100) {
      errors.title = 'Task title is required – enter 1 to 100 characters';
    }
    if ((input.description?.length ?? 0) > 500) {
      errors.description = 'Notes must be 500 characters or fewer';
    }
    if (!input.category) errors.category = 'Category is required';
    if (
      input.time !== undefined &&
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.time)
    ) {
      errors.time = 'Choose a valid time';
    }
    return errors;
  }
}
