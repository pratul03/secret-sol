'use client';

import * as React from 'react';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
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

interface CustomTimePickerProps {
  value?: string; // Format: "HH:mm" or "hh:mm A"
  onChange?: (time: string) => void;
  format24?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

export function CustomTimePicker({
  value,
  onChange,
  format24 = false,
  disabled = false,
  placeholder = 'Select time...',
  className,
}: CustomTimePickerProps) {
  const [open, setOpen] = React.useState(false);

  const parsed = React.useMemo(() => {
    if (!value) return { hour: '09', minute: '00', period: 'AM' };
    const parts = value.split(':');
    let h = parseInt(parts[0] || '9', 10);
    const rest = parts[1] || '00';
    const m = rest.substring(0, 2);
    let p = 'AM';

    if (value.toLowerCase().includes('pm')) {
      p = 'PM';
    } else if (value.toLowerCase().includes('am')) {
      p = 'AM';
    } else if (h >= 12) {
      if (!format24) {
        p = 'PM';
        if (h > 12) h -= 12;
      }
    }

    const hourStr = h.toString().padStart(2, '0');
    return { hour: hourStr, minute: m, period: p };
  }, [value, format24]);

  const handleApply = (h: string, m: string, p: string) => {
    let result = '';
    if (format24) {
      result = `${h}:${m}`;
    } else {
      result = `${h}:${m} ${p}`;
    }
    onChange?.(result);
  };

  const hours = format24
    ? Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'))
    : Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));

  const minutes = Array.from({ length: 12 }, (_, i) =>
    (i * 5).toString().padStart(2, '0')
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          className={cn(
            'justify-between h-10 font-normal px-3',
            !value && 'text-muted-foreground',
            className
          )}
        >
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span>{value || placeholder}</span>
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-4" align="start">
        <div className="flex items-center gap-2">
          {/* Hour */}
          <div className="flex flex-col gap-1 items-center">
            <span className="text-[11px] font-semibold text-muted-foreground">Hour</span>
            <Select
              value={parsed.hour}
              onValueChange={(val) => {
                handleApply(val, parsed.minute, parsed.period);
              }}
            >
              <SelectTrigger className="w-16">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-48">
                {hours.map((h) => (
                  <SelectItem key={h} value={h}>
                    {h}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <span className="text-xl font-bold mt-5">:</span>

          {/* Minute */}
          <div className="flex flex-col gap-1 items-center">
            <span className="text-[11px] font-semibold text-muted-foreground">Minute</span>
            <Select
              value={parsed.minute}
              onValueChange={(val) => {
                handleApply(parsed.hour, val, parsed.period);
              }}
            >
              <SelectTrigger className="w-16">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-48">
                {minutes.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* AM / PM (if 12h) */}
          {!format24 && (
            <div className="flex flex-col gap-1 items-center ml-2">
              <span className="text-[11px] font-semibold text-muted-foreground">Period</span>
              <Select
                value={parsed.period}
                onValueChange={(val) => {
                  handleApply(parsed.hour, parsed.minute, val);
                }}
              >
                <SelectTrigger className="w-18">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AM">AM</SelectItem>
                  <SelectItem value="PM">PM</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
