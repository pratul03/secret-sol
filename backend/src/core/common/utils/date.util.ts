import {
  format,
  parseISO,
  isValid,
  startOfDay,
  endOfDay,
  addDays,
  differenceInDays,
} from 'date-fns';
import { toZonedTime, fromZonedTime, format as formatTZ } from 'date-fns-tz';
import * as chrono from 'chrono-node';

const DEFAULT_TZ = process.env['DEFAULT_TIMEZONE'] ?? 'Asia/Kolkata';

export function utcNow(): Date {
  return new Date();
}

export function toUTC(date: Date, timezone = DEFAULT_TZ): Date {
  return fromZonedTime(date, timezone);
}

export function toZoned(date: Date, timezone = DEFAULT_TZ): Date {
  return toZonedTime(date, timezone);
}

export function formatDate(date: Date, fmt = 'dd/MM/yyyy', timezone = DEFAULT_TZ): string {
  const zonedDate = toZonedTime(date, timezone);
  return formatTZ(zonedDate, fmt, { timeZone: timezone });
}

export function formatDateTime(date: Date, timezone = DEFAULT_TZ): string {
  return formatDate(date, 'dd/MM/yyyy HH:mm:ss', timezone);
}

export function parseDate(dateStr: string): Date | null {
  const parsed = parseISO(dateStr);
  return isValid(parsed) ? parsed : null;
}

export function parseNaturalDate(text: string, refDate?: Date): Date | null {
  const result = chrono.parseDate(text, refDate);
  return result;
}

export function daysBetween(from: Date, to: Date): number {
  return differenceInDays(to, from);
}

export function startOfUTCDay(date: Date): Date {
  return startOfDay(date);
}

export function endOfUTCDay(date: Date): Date {
  return endOfDay(date);
}

export function addCalendarDays(date: Date, days: number): Date {
  return addDays(date, days);
}

export function isoFormat(date: Date): string {
  return format(date, "yyyy-MM-dd'T'HH:mm:ss.SSSxxx");
}
