import { DateFormat } from '../models/enums';
import { SettingsRepository } from '../repositories/SettingsRepository';
import { LocalDatabase } from './LocalDatabase';

// Realises: FR-25, BR-06.
export class SqliteSettingsRepository implements SettingsRepository {
  constructor(private readonly localDatabase: LocalDatabase) {}

  async getDateFormat(): Promise<DateFormat> {
    const result = await this.localDatabase.database.getFirstAsync<{
      value: string;
    }>("SELECT value FROM app_setting WHERE key = 'date_format'");
    return (
      Object.values(DateFormat).find(format => format === result?.value) ??
      DateFormat.DAY_MONTH_YEAR
    );
  }

  async setDateFormat(format: DateFormat): Promise<void> {
    await this.localDatabase.database.runAsync(
      "INSERT OR REPLACE INTO app_setting (key, value) VALUES ('date_format', ?)",
      format,
    );
  }
}
