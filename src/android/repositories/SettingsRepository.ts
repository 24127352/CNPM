import { DateFormat } from '../models/enums';

export interface SettingsRepository {
  getDateFormat(): Promise<DateFormat>;
  setDateFormat(format: DateFormat): Promise<void>;
}
