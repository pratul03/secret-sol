'use client';

import { useRouter } from 'next/navigation';
import { Tickets, FileText, ArrowRight } from 'lucide-react';
import { PageShell } from '@/components/layout/PageShell';
import { SolErpLogo } from '@/components/custom/SolErpLogo';
import { useAuthStore } from '@/stores/auth.store';

export default function CustomerPortalPage() {
  const router = useRouter();
  const { company } = useAuthStore();

  const cards = [
    { label: 'My tickets', sub: 'Open support & service requests', href: '/customer-portal/tickets', icon: Tickets },
    { label: 'My invoices', sub: 'GST invoices & payment status', href: '/customer-portal/invoices', icon: FileText },
  ];

  return (
    <PageShell
      title="Customer portal"
      description="External customer self-service view for quotes, invoices, and support tickets."
      breadcrumbs={[
        { label: 'Workspace', href: '/dashboard' },
        { label: 'Portals', href: '/portal' },
        { label: 'Customer portal' },
      ]}
    >
      <section className="rounded-[24px] border border-white/80 dark:border-white/10 bg-white/72 dark:bg-[#302a32]/80 backdrop-blur-2xl p-6 shadow-[0_8px_30px_rgba(53,32,53,0.05)] space-y-2">
        <SolErpLogo size="md" />
        <h2 className="text-xl font-bold pt-2">
          {company?.name || 'Customer Account'}
        </h2>
        <p className="text-xs text-muted-foreground">
          Self-Service Quotes, Invoices &amp; Support Portal
        </p>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.href}
              type="button"
              onClick={() => router.push(c.href)}
              className="rounded-[24px] border border-white/80 dark:border-white/10 bg-white/72 dark:bg-[#302a32]/80 backdrop-blur-2xl p-5 text-left hover:bg-card transition-all flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <span className="h-10 w-10 rounded-xl bg-secondary text-secondary-foreground grid place-items-center">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-bold text-sm">{c.label}</p>
                  <p className="text-xs text-muted-foreground">{c.sub}</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </button>
          );
        })}
      </div>
    </PageShell>
  );
}
