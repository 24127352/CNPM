import { DateFormat } from '../models/enums';
import { SettingsRepository } from '../repositories/SettingsRepository';

// Realises: FR-25, BR-06.
export class SettingsService {
  constructor(private readonly settings: SettingsRepository) {}

  getDateFormat(): Promise<DateFormat> {
    return this.settings.getDateFormat();
  }

  setDateFormat(format: DateFormat): Promise<void> {
    return this.settings.setDateFormat(format);
  }
}
