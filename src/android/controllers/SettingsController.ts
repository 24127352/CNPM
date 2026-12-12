import { DateFormat } from '../models/enums';
import { SettingsService } from '../services/SettingsService';

// Realises: FR-25.
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  getDateFormat(): Promise<DateFormat> {
    return this.settings.getDateFormat();
  }

  setDateFormat(format: DateFormat): Promise<void> {
    return this.settings.setDateFormat(format);
  }
}
