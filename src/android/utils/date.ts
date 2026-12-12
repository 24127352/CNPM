import { DateFormat } from '../models/enums';

export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDateKey(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

export function getToday(): string {
  return toLocalDateKey(new Date());
}

export function addDays(value: string, amount: number): string {
  const date = parseLocalDateKey(value);
  date.setDate(date.getDate() + amount);
  return toLocalDateKey(date);
}

export function formatDate(value: string, format: DateFormat): string {
  const [year, month, day] = value.split('-');
  if (format === DateFormat.MONTH_DAY_YEAR) return `${month}/${day}/${year}`;
  if (format === DateFormat.YEAR_MONTH_DAY) return `${year}-${month}-${day}`;
  return `${day}/${month}/${year}`;
}

export function weekdayLabel(value: string): string {
  return parseLocalDateKey(value).toLocaleDateString('en-US', {
    weekday: 'long',
  });
}

export function formatTime(value: string): string {
  const [hours, minutes] = value.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function parseTime(value: string): Date {
  const [hours, minutes] = value.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export function toTimeKey(value: Date): string {
  const hours = String(value.getHours()).padStart(2, '0');
  const minutes = String(value.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}
