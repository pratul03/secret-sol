import * as chrono from 'chrono-node';
import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  subMonths,
  startOfYear,
  endOfYear,
} from 'date-fns';

export interface DateRangeSlot {
  fromDate: Date;
  toDate: Date;
  label: string;
}

export class SlotParser {
  /**
   * Parses date range keywords or natural language from query text.
   */
  static parseDateRange(text: string): DateRangeSlot {
    const lower = text.toLowerCase();
    const now = new Date();

    if (lower.includes('today')) {
      return {
        fromDate: startOfDay(now),
        toDate: endOfDay(now),
        label: 'today',
      };
    }

    if (lower.includes('yesterday')) {
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      return {
        fromDate: startOfDay(yesterday),
        toDate: endOfDay(yesterday),
        label: 'yesterday',
      };
    }

    if (lower.includes('this week')) {
      return {
        fromDate: startOfWeek(now, { weekStartsOn: 1 }),
        toDate: endOfWeek(now, { weekStartsOn: 1 }),
        label: 'this week',
      };
    }

    if (lower.includes('last month')) {
      const prevMonth = subMonths(now, 1);
      return {
        fromDate: startOfMonth(prevMonth),
        toDate: endOfMonth(prevMonth),
        label: 'last month',
      };
    }

    if (lower.includes('this month') || lower.includes('current month')) {
      return {
        fromDate: startOfMonth(now),
        toDate: endOfMonth(now),
        label: 'this month',
      };
    }

    if (lower.includes('this year') || lower.includes('current year')) {
      return {
        fromDate: startOfYear(now),
        toDate: endOfYear(now),
        label: 'this year',
      };
    }

    // Try chrono parsing for specific natural dates
    const parsed = chrono.parse(text);
    if (parsed.length > 0) {
      const first = parsed[0];
      const startDate = first.start ? first.start.date() : now;
      const endDate = first.end ? first.end.date() : endOfDay(startDate);
      return {
        fromDate: startOfDay(startDate),
        toDate: endOfDay(endDate),
        label: first.text,
      };
    }

    // Default to current month
    return {
      fromDate: startOfMonth(now),
      toDate: endOfMonth(now),
      label: 'this month',
    };
  }

  /**
   * Extracts positive integer if requested (e.g. "top 5 customers" -> 5)
   */
  static parseNumber(text: string, defaultNum = 5): number {
    const match = text.match(/\b(top|first|last)?\s*(\d+)\b/i);
    if (match && match[2]) {
      const num = parseInt(match[2], 10);
      if (num > 0 && num <= 100) return num;
    }
    return defaultNum;
  }
}
