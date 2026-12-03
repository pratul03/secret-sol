'use client';

import * as React from 'react';
import {
  format,
  subDays,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  subMonths,
  addMonths,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  setMonth,
  setYear,
  getYear,
  getMonth,
  isAfter,
  isBefore,
} from 'date-fns';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

export interface DateRange {
  from?: Date;
  to?: Date;
}

interface CustomDateCalendarProps {
  value?: Date | DateRange | string;
  onChange?: (date: Date | DateRange | undefined) => void;
  isRange?: boolean;
  placeholder?: string;
  className?: string;
  showPresets?: boolean;
  disabled?: boolean;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function CustomDateCalendar({
  value,
  onChange,
  isRange = false,
  placeholder = 'Select date...',
  className,
  showPresets = false,
  disabled = false,
}: CustomDateCalendarProps) {
  const [open, setOpen] = React.useState(false);

  // Normalize parsed value
  const parsedDate = React.useMemo<Date | undefined>(() => {
    if (!value) return undefined;
    if (value instanceof Date) return value;
    if (typeof value === 'string') {
      const d = /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? new Date(
            Number(value.substring(0, 4)),
            Number(value.substring(5, 7)) - 1,
            Number(value.substring(8, 10))
          )
        : new Date(value);
      return isNaN(d.getTime()) ? undefined : d;
    }
    return undefined;
  }, [value]);

  const parsedRange = React.useMemo<DateRange | undefined>(() => {
    if (isRange && value && typeof value === 'object' && !(value instanceof Date)) {
      return value as DateRange;
    }
    return undefined;
  }, [value, isRange]);

  const [currentMonth, setCurrentMonth] = React.useState<Date>(() => {
    if (parsedDate) return parsedDate;
    if (parsedRange?.from) return parsedRange.from;
    return new Date();
  });

  // Sync viewed month when opening
  React.useEffect(() => {
    if (open) {
      if (parsedDate) {
        setCurrentMonth(parsedDate);
      } else if (parsedRange?.from) {
        setCurrentMonth(parsedRange.from);
      }
    }
  }, [open, parsedDate, parsedRange]);

  // Days in 7-column calendar grid
  const daysInGrid = React.useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 }); // Sunday
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 }); // Saturday
    return eachDayOfInterval({ start: startDate, end: endDate });
  }, [currentMonth]);

  // Years list for quick jumping (current - 75 to current + 10)
  const yearsList = React.useMemo(() => {
    const currentY = new Date().getFullYear();
    const list: number[] = [];
    for (let y = currentY + 10; y >= currentY - 75; y--) {
      list.push(y);
    }
    return list;
  }, []);

  const formattedDisplay = React.useMemo(() => {
    if (isRange) {
      if (parsedRange?.from && parsedRange?.to) {
        return `${format(parsedRange.from, 'dd MMM yyyy')} - ${format(
          parsedRange.to,
          'dd MMM yyyy',
        )}`;
      }
      if (parsedRange?.from) {
        return format(parsedRange.from, 'dd MMM yyyy');
      }
      return placeholder;
    }

    if (parsedDate) {
      return format(parsedDate, 'dd MMM yyyy');
    }

    return placeholder;
  }, [parsedDate, parsedRange, isRange, placeholder]);

  const handlePrevMonth = () => setCurrentMonth((prev) => subMonths(prev, 1));
  const handleNextMonth = () => setCurrentMonth((prev) => addMonths(prev, 1));

  const handleMonthChange = (monthIdx: string) => {
    setCurrentMonth((prev) => setMonth(prev, parseInt(monthIdx, 10)));
  };

  const handleYearChange = (yearStr: string) => {
    setCurrentMonth((prev) => setYear(prev, parseInt(yearStr, 10)));
  };

  const handleDayClick = (day: Date) => {
    if (isRange) {
      if (!parsedRange?.from || (parsedRange.from && parsedRange.to)) {
        onChange?.({ from: day, to: undefined });
      } else {
        if (isBefore(day, parsedRange.from)) {
          onChange?.({ from: day, to: parsedRange.from });
        } else {
          onChange?.({ from: parsedRange.from, to: day });
        }
        setOpen(false);
      }
    } else {
      onChange?.(day);
      setOpen(false);
    }
  };

  const isSelected = (day: Date) => {
    if (isRange) {
      if (parsedRange?.from && isSameDay(day, parsedRange.from)) return true;
      if (parsedRange?.to && isSameDay(day, parsedRange.to)) return true;
      return false;
    }
    return parsedDate ? isSameDay(day, parsedDate) : false;
  };

  const isInRange = (day: Date) => {
    if (!isRange || !parsedRange?.from || !parsedRange?.to) return false;
    return isAfter(day, parsedRange.from) && isBefore(day, parsedRange.to);
  };

  const presets = [
    { label: 'Today', getValue: () => new Date() },
    { label: 'Yesterday', getValue: () => subDays(new Date(), 1) },
    {
      label: 'This Month',
      getValue: () => ({ from: startOfMonth(new Date()), to: endOfMonth(new Date()) }),
    },
    {
      label: 'Last Month',
      getValue: () => {
        const last = subMonths(new Date(), 1);
        return { from: startOfMonth(last), to: endOfMonth(last) };
      },
    },
  ];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          className={cn(
            'justify-between text-left font-normal h-8.5 rounded-lg border-input bg-background/50 px-3 py-1.5 text-xs shadow-2xs hover:bg-background focus:bg-background transition-colors w-full',
            !value && 'text-muted-foreground',
            className,
          )}
        >
          <div className="flex items-center gap-2 truncate">
            <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <span className="truncate">{formattedDisplay}</span>
          </div>
          <ChevronDown className="h-3.5 w-3.5 opacity-50 shrink-0 ml-1.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-3 bg-card border border-border shadow-md rounded-xl"
        align="start"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          {showPresets && isRange && (
            <div className="border-b sm:border-b-0 sm:border-r border-border pb-2 sm:pb-0 sm:pr-3 flex flex-col gap-1 min-w-[110px]">
              <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                Presets
              </span>
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    onChange?.(preset.getValue() as any);
                    setOpen(false);
                  }}
                  className="text-left text-xs px-2 py-1 rounded-md text-foreground hover:bg-muted/70 transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-2 w-[252px]">
            {/* Header: Month & Year Selectors + Nav Chevrons */}
            <div className="flex items-center justify-between gap-1 pb-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handlePrevMonth}
                className="h-7 w-7 rounded-lg text-muted-foreground hover:text-foreground shrink-0"
                title="Previous Month"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>

              <div className="flex items-center gap-1">
                <Select
                  value={getMonth(currentMonth).toString()}
                  onValueChange={handleMonthChange}
                >
                  <SelectTrigger className="h-7 px-2 text-xs font-semibold rounded-md border-border/70 bg-background/50 hover:bg-background gap-1">
                    <SelectValue>{MONTH_NAMES[getMonth(currentMonth)]}</SelectValue>
                  </SelectTrigger>
                  <SelectContent className="max-h-56">
                    {MONTH_NAMES.map((name, idx) => (
                      <SelectItem key={name} value={idx.toString()} className="text-xs">
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={getYear(currentMonth).toString()}
                  onValueChange={handleYearChange}
                >
                  <SelectTrigger className="h-7 px-2 text-xs font-semibold rounded-md border-border/70 bg-background/50 hover:bg-background gap-1">
                    <SelectValue>{getYear(currentMonth)}</SelectValue>
                  </SelectTrigger>
                  <SelectContent className="max-h-56">
                    {yearsList.map((y) => (
                      <SelectItem key={y} value={y.toString()} className="text-xs">
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleNextMonth}
                className="h-7 w-7 rounded-lg text-muted-foreground hover:text-foreground shrink-0"
                title="Next Month"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>

            {/* Weekday Row */}
            <div className="grid grid-cols-7 gap-1 text-center py-1 border-y border-border/50">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                <span
                  key={d}
                  className="text-[11px] font-semibold text-muted-foreground select-none"
                >
                  {d}
                </span>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1">
              {daysInGrid.map((day) => {
                const isCurrent = isSameMonth(day, currentMonth);
                const selected = isSelected(day);
                const today = isToday(day);
                const inRange = isInRange(day);

                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => handleDayClick(day)}
                    className={cn(
                      'h-8 w-8 text-xs rounded-lg flex items-center justify-center font-normal transition-colors select-none',
                      !isCurrent && 'text-muted-foreground/30 hover:text-muted-foreground',
                      isCurrent && !selected && 'text-foreground hover:bg-muted/70',
                      today && !selected && 'border border-primary/50 font-semibold text-primary',
                      inRange && !selected && 'bg-primary/10 text-primary rounded-none',
                      selected &&
                        'bg-primary text-primary-foreground font-semibold shadow-2xs hover:bg-primary/90',
                    )}
                  >
                    {format(day, 'd')}
                  </button>
                );
              })}
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-1.5 border-t border-border/50 text-xs">
              <button
                type="button"
                onClick={() => {
                  onChange?.(undefined);
                  setOpen(false);
                }}
                className="text-[11px] text-muted-foreground hover:text-foreground font-medium transition-colors"
              >
                Clear
              </button>

              <button
                type="button"
                onClick={() => {
                  const today = new Date();
                  setCurrentMonth(today);
                  onChange?.(isRange ? { from: today, to: today } : today);
                  setOpen(false);
                }}
                className="text-[11px] text-primary hover:underline font-semibold"
              >
                Today
              </button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
