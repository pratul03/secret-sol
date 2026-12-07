'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, MapPin, UserCheck, Clock } from 'lucide-react';
import api from '@/lib/api';
import { PageShell } from '@/components/layout/PageShell';
import { StatusBadge } from '@/components/custom/StatusBadge';
import { Button } from '@/components/ui/button';

interface WorkOrderRow {
  id: string;
  code: string;
  title: string;
  owner: string;
  meta: string;
  status: string;
}

export default function DispatchPage() {
  const router = useRouter();
  const [selected, setSelected] = React.useState(0);

  const { data: visits = [], isLoading } = useQuery<WorkOrderRow[]>({
    queryKey: ['field-service', 'work-orders'],
    queryFn: async () => {
      const res = await api.get('/field-service/work-orders');
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const current = visits[selected] ?? visits[0];

  return (
    <PageShell
      title="Dispatch"
      description="Live field service visit board, technician routing, and site status."
      breadcrumbs={[
        { label: 'Workspace', href: '/dashboard' },
        { label: 'Field service', href: '/field-service/dispatch' },
        { label: 'Dispatch' },
      ]}
      actions={
        <Button onClick={() => router.push('/field-service/work-orders')}>
          All work orders
        </Button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-[24px] border border-white/80 dark:border-white/10 bg-white/72 dark:bg-[#302a32]/80 backdrop-blur-2xl p-5 shadow-[0_8px_30px_rgba(53,32,53,0.05)] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight">Today&apos;s visits</h2>
            <Button
              variant="link"
              size="sm"
              onClick={() => router.push('/field-service/schedule')}
            >
              Schedule →
            </Button>
          </div>
          {isLoading ? (
            <p className="text-xs text-muted-foreground py-6 text-center">
              Loading dispatch queue...
            </p>
          ) : visits.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-xs text-muted-foreground">
                No field work orders scheduled yet.
              </p>
              <Button
                size="sm"
                onClick={() => router.push('/field-service/work-orders')}
              >
                Create work order
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {visits.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelected(idx)}
                  className={`w-full text-left rounded-2xl p-3.5 transition-all flex items-center justify-between gap-3 ${
                    selected === idx
                      ? 'bg-secondary/80 border border-primary/25'
                      : 'bg-white/50 dark:bg-white/5 hover:bg-card border border-border/50'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[11px] text-muted-foreground">
                      {v.code} · {v.meta || 'Scheduled'}
                    </p>
                    <p className="text-sm font-semibold truncate">{v.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{v.owner}</p>
                  </div>
                  <StatusBadge status={v.status} />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-[24px] border border-white/80 dark:border-white/10 bg-white/72 dark:bg-[#302a32]/80 backdrop-blur-2xl p-5 shadow-[0_8px_30px_rgba(53,32,53,0.05)] space-y-4">
          {current ? (
            <>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-primary">
                  {current.code}
                </span>
                <StatusBadge status={current.status} />
              </div>
              <div>
                <h3 className="text-lg font-bold">{current.title}</h3>
                <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  {current.meta || 'Site details'}
                </p>
              </div>

              <svg viewBox="0 0 440 150" className="w-full rounded-2xl border border-border/50">
                <rect width="440" height="150" fill="#e9e7df" />
                <path fill="#cbe2c4" d="M0 10L70 0 120 80 30 90ZM330 125l110-55v80H350" />
                <path fill="none" stroke="#bcddea" strokeWidth="20" d="M20 160Q160 30 320 55T445 0" />
                <path
                  fill="none"
                  stroke="white"
                  strokeWidth="7"
                  d="M0 40L440 140M42 0L80 150M120 0L170 150M0 130L440 8M180 150L310 0M265 0L380 150M0 93L440 58"
                />
                <path d="M220 89Q180 42 220 40Q260 42 220 89" fill="#ed5726" />
                <circle cx="220" cy="56" r="6" fill="white" />
              </svg>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="flex items-center gap-2 font-medium">
                  <UserCheck className="h-4 w-4 text-primary" />
                  {current.owner}
                </span>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  {current.meta || 'Today'}
                </span>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => router.push('/field-service/assets')}
                >
                  Asset details
                </Button>
                <Button
                  className="flex-1 gap-1.5"
                  onClick={() => router.push('/field-service/reports')}
                >
                  Service reports
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </>
          ) : (
            <p className="text-xs text-muted-foreground py-12 text-center">
              Select or create a work order to view dispatch details.
            </p>
          )}
        </section>
      </div>
    </PageShell>
  );
}
