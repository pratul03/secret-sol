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
} from 'date-fns';
import { type DateRange } from 'react-day-picker';
import { Calendar as CalendarIcon, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

export type { DateRange };

interface CustomDateCalendarProps {
  value?: Date | DateRange;
  onChange?: (date: Date | DateRange | undefined) => void;
  isRange?: boolean;
  placeholder?: string;
  className?: string;
  showPresets?: boolean;
}

export function CustomDateCalendar({
  value,
  onChange,
  isRange = false,
  placeholder = 'Select date...',
  className,
  showPresets = true,
}: CustomDateCalendarProps) {
  const [open, setOpen] = React.useState(false);

  const presets = [
    {
      label: 'Today',
      getValue: (): Date | DateRange => {
        const today = new Date();
        return isRange ? { from: today, to: today } : today;
      },
    },
    {
      label: 'Yesterday',
      getValue: (): Date | DateRange => {
        const yesterday = subDays(new Date(), 1);
        return isRange ? { from: yesterday, to: yesterday } : yesterday;
      },
    },
    {
      label: 'This Week',
      getValue: (): DateRange => ({
        from: startOfWeek(new Date(), { weekStartsOn: 1 }),
        to: endOfWeek(new Date(), { weekStartsOn: 1 }),
      }),
    },
    {
      label: 'Last 7 Days',
      getValue: (): DateRange => ({
        from: subDays(new Date(), 6),
        to: new Date(),
      }),
    },
    {
      label: 'This Month',
      getValue: (): DateRange => ({
        from: startOfMonth(new Date()),
        to: endOfMonth(new Date()),
      }),
    },
    {
      label: 'Last Month',
      getValue: (): DateRange => {
        const lastMonth = subMonths(new Date(), 1);
        return {
          from: startOfMonth(lastMonth),
          to: endOfMonth(lastMonth),
        };
      },
    },
  ];

  const formattedDisplay = React.useMemo(() => {
    if (!value) return placeholder;

    if (isRange) {
      const range = value as DateRange;
      if (range.from && range.to) {
        return `${format(range.from, 'dd MMM yyyy')} - ${format(
          range.to,
          'dd MMM yyyy'
        )}`;
      }
      if (range.from) {
        return format(range.from, 'dd MMM yyyy');
      }
      return placeholder;
    }

    return format(value as Date, 'dd MMM yyyy');
  }, [value, isRange, placeholder]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'justify-between text-left font-normal h-10 px-3',
            !value && 'text-muted-foreground',
            className
          )}
        >
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
            <span className="truncate">{formattedDisplay}</span>
          </div>
          <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 flex flex-col sm:flex-row" align="start">
        {showPresets && (
          <div className="border-b sm:border-b-0 sm:border-r border-border p-3 flex flex-col gap-1 min-w-[130px]">
            <p className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">
              Presets
            </p>
            {presets.map((preset) => (
              <Button
                key={preset.label}
                variant="ghost"
                size="sm"
                className="justify-start text-xs font-normal h-8"
                onClick={() => {
                  onChange?.(preset.getValue());
                  setOpen(false);
                }}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        )}
        <div className="p-3">
          {isRange ? (
            <Calendar
              mode="range"
              selected={value as DateRange | undefined}
              onSelect={(val) => {
                onChange?.(val);
              }}
            />
          ) : (
            <Calendar
              mode="single"
              selected={value as Date | undefined}
              onSelect={(val) => {
                onChange?.(val);
                setOpen(false);
              }}
            />
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
