'use client';

import * as React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarPage() {
  const [offset, setOffset] = React.useState(0);
  const current = new Date(2026, 11 + offset, 1);
  const daysInMonth = new Date(2026, 12 + offset, 0).getDate();
  const startDay = current.getDay();

  const events: Record<number, { label: string; color: string }[]> = {
    5: [{ label: 'GST Filing Due', color: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' }],
    14: [{ label: 'Sprint Milestone', color: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300' }],
    22: [{ label: 'Payroll Review', color: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' }],
    27: [{ label: '6 Field Visits', color: 'bg-primary/15 text-primary' }],
  };

  return (
    <PageShell
      title="Calendar"
      description="Unified schedule for field dispatches, payroll cutoffs, tax deadlines, and team leave."
      breadcrumbs={[
        { label: 'Workspace', href: '/dashboard' },
        { label: 'Calendar' },
      ]}
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label="Previous month"
            onClick={() => setOffset((o) => o - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-semibold min-w-32 text-center">
            {current.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </span>
          <Button
            variant="outline"
            size="icon"
            aria-label="Next month"
            onClick={() => setOffset((o) => o + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      }
    >
      <section className="rounded-[24px] border border-white/80 dark:border-white/10 bg-white/72 dark:bg-[#302a32]/80 backdrop-blur-2xl p-5 shadow-[0_8px_30px_rgba(53,32,53,0.05)] overflow-x-auto">
        <div className="grid grid-cols-7 min-w-[680px] border-t border-l border-border/60 rounded-xl overflow-hidden">
          {DAYS.map((d) => (
            <div
              key={d}
              className="p-3 text-xs font-bold uppercase tracking-wider text-muted-foreground border-r border-b border-border/60 bg-white/40 dark:bg-white/5"
            >
              {d}
            </div>
          ))}
          {Array.from({ length: startDay }).map((_, i) => (
            <div key={`empty-${i}`} className="min-h-24 p-2 border-r border-b border-border/60 bg-muted/20" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const dayEvents = offset === 0 ? events[day] ?? [] : [];
            const isToday = offset === 0 && day === 27;
            return (
              <div
                key={day}
                className={`min-h-24 p-2.5 border-r border-b border-border/60 ${
                  isToday ? 'bg-secondary/70' : ''
                }`}
              >
                <span className={`text-xs font-semibold ${isToday ? 'text-primary' : 'text-foreground'}`}>
                  {day}
                </span>
                <div className="mt-1.5 space-y-1">
                  {dayEvents.map((ev) => (
                    <Badge key={ev.label} variant="secondary" className={`w-full justify-start text-[10px] ${ev.color}`}>
                      {ev.label}
                    </Badge>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </PageShell>
  );
}
