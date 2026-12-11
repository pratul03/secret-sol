'use client';

import { useRouter } from 'next/navigation';
import { Clock, CalendarCheck, Receipt, FileText, ArrowRight } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { SolErpLogo } from '@/components/custom/SolErpLogo';
import { useAuthStore } from '@/stores/auth.store';

export default function MyWorkspacePage() {
  const router = useRouter();
  const { user } = useAuthStore();

  const cards = [
    { label: 'My attendance', sub: 'Punch in/out & shift logs', href: '/portal/attendance', icon: Clock },
    { label: 'My leave', sub: 'Balances & leave requests', href: '/portal/leave', icon: CalendarCheck },
    { label: 'My expenses', sub: 'Submit & track claims', href: '/portal/expenses', icon: Receipt },
    { label: 'My payslips', sub: 'Download monthly PDFs', href: '/portal/payslips', icon: FileText },
  ];

  return (
    <PageShell
      title="My workspace"
      description="Employee self-service portal for attendance, leave, expenses, and payslips."
      breadcrumbs={[
        { label: 'Workspace', href: '/dashboard' },
        { label: 'Portals', href: '/portal' },
        { label: 'My workspace' },
      ]}
    >
      <section className="rounded-[24px] border border-white/80 dark:border-white/10 bg-white/72 dark:bg-[#302a32]/80 backdrop-blur-2xl p-6 shadow-[0_8px_30px_rgba(53,32,53,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <SolErpLogo size="md" />
          <h2 className="text-xl font-bold pt-2">
            {user ? `${user.firstName} ${user.lastName}` : 'Pratul Makar'}
          </h2>
          <p className="text-xs text-muted-foreground">
            {user?.email || 'admin@solerp.io'} · Employee Self-Service
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.href}
              type="button"
              onClick={() => router.push(c.href)}
              className="rounded-[24px] border border-white/80 dark:border-white/10 bg-white/72 dark:bg-[#302a32]/80 backdrop-blur-2xl p-5 text-left hover:bg-card transition-all flex flex-col justify-between gap-4"
            >
              <span className="h-10 w-10 rounded-xl bg-secondary text-secondary-foreground grid place-items-center">
                <Icon className="h-5 w-5" />
              </span>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-sm">{c.label}</p>
                  <p className="text-xs text-muted-foreground">{c.sub}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </button>
          );
        })}
      </div>
    </PageShell>
  );
}
