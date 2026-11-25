'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { JobRequisitionItem } from '@/types/modules.types';
import {
  Link2,
  Copy,
  Check,
  ExternalLink,
  Globe,
  Share2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';

interface JobMagicLinksModalProps {
  job: JobRequisitionItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ChannelConfig {
  id: string;
  source: string;
  badgeLabel: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  utmSource: string;
  utmMedium: string;
  description: string;
}

const CHANNELS: ChannelConfig[] = [
  {
    id: 'linkedin',
    source: 'LinkedIn Talent Solutions',
    badgeLabel: 'LinkedIn',
    badgeBg: 'bg-[#0A66C2]/10',
    badgeText: 'text-[#0A66C2] dark:text-[#529bf0]',
    badgeBorder: 'border-[#0A66C2]/20',
    utmSource: 'linkedin',
    utmMedium: 'job_post',
    description: 'Auto-tags applicants applying via LinkedIn jobs, posts & InMail campaigns.',
  },
  {
    id: 'naukri',
    source: 'Naukri.com Enterprise',
    badgeLabel: 'Naukri',
    badgeBg: 'bg-sky-500/10',
    badgeText: 'text-sky-600 dark:text-sky-400',
    badgeBorder: 'border-sky-500/20',
    utmSource: 'naukri',
    utmMedium: 'job_board',
    description: 'Tracks candidate discovery from Naukri fast-forward & portal listings.',
  },
  {
    id: 'indeed',
    source: 'Indeed Prime',
    badgeLabel: 'Indeed',
    badgeBg: 'bg-indigo-500/10',
    badgeText: 'text-indigo-600 dark:text-indigo-400',
    badgeBorder: 'border-indigo-500/20',
    utmSource: 'indeed',
    utmMedium: 'cpc',
    description: 'Captures inbound talent from Indeed search index and sponsored CPC slots.',
  },
  {
    id: 'referral',
    source: 'Direct & Employee Referral Portal',
    badgeLabel: 'Referral',
    badgeBg: 'bg-emerald-500/10',
    badgeText: 'text-emerald-600 dark:text-emerald-400',
    badgeBorder: 'border-emerald-500/20',
    utmSource: 'referral',
    utmMedium: 'direct',
    description: 'Shareable magic link for employee referrals, email invites, and social outreach.',
  },
];

export function JobMagicLinksModal({ job, open, onOpenChange }: JobMagicLinksModalProps) {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [origin, setOrigin] = React.useState('http://localhost:3000');

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin);
    }
  }, []);

  if (!job) return null;

  const handleCopy = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    toast.success('Syndication magic link copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleOpen = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto p-0 gap-0 rounded-2xl border bg-card shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b bg-muted/20 space-y-3">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5">
              <Link2 className="h-5 w-5" />
            </div>
            <div className="space-y-1 min-w-0">
              <DialogTitle className="text-lg font-bold tracking-tight text-foreground flex items-center gap-2">
                Syndication Magic Links
              </DialogTitle>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-foreground text-xs">
                  {job.title}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground font-medium">
                  {job.department}
                </span>
                {job.location && (
                  <span className="text-[11px] text-muted-foreground flex items-center gap-1 font-medium">
                    <MapPin className="h-3 w-3 text-primary" /> {job.location}
                  </span>
                )}
              </div>
            </div>
          </div>
          <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
            Distribute these attribution-tagged URLs across hiring channels. Candidates who apply through these links are automatically tracked by source in your ATS pipeline.
          </DialogDescription>
        </div>

        {/* Channel Cards */}
        <div className="p-6 space-y-3.5 bg-card">
          {CHANNELS.map((ch) => {
            const url = `${origin}/careers/${job.id}?utm_source=${ch.utmSource}&utm_medium=${ch.utmMedium}`;
            const isCopied = copiedId === ch.id;

            return (
              <div
                key={ch.id}
                className="rounded-xl border border-border/80 bg-muted/20 hover:bg-muted/40 p-4 space-y-2.5 transition-all hover:border-primary/30"
              >
                {/* Header row */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${ch.badgeBg} ${ch.badgeText} ${ch.badgeBorder}`}
                    >
                      {ch.badgeLabel}
                    </span>
                    <span className="font-semibold text-xs text-foreground truncate">
                      {ch.source}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground bg-muted px-2 py-0.5 rounded">
                    utm_source={ch.utmSource}
                  </span>
                </div>

                <p className="text-[11px] text-muted-foreground leading-normal">
                  {ch.description}
                </p>

                {/* URL and Actions Bar */}
                <div className="flex items-center gap-2 pt-0.5">
                  <div className="relative flex-1 min-w-0">
                    <input
                      readOnly
                      value={url}
                      onClick={(e) => (e.target as HTMLInputElement).select()}
                      className="w-full h-8 px-3 text-[11px] font-mono text-foreground/80 bg-background rounded-lg border border-input/80 focus:outline-none focus:ring-1 focus:ring-primary truncate cursor-pointer shadow-2xs"
                      title="Click to select all"
                    />
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 px-2.5 gap-1.5 text-xs text-muted-foreground hover:text-foreground hover:border-primary/40 shrink-0"
                    onClick={() => handleOpen(url)}
                    title="Preview link in new tab"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-primary" />
                    <span className="hidden sm:inline">Open</span>
                  </Button>

                  <Button
                    size="sm"
                    variant={isCopied ? 'default' : 'outline'}
                    className={`h-8 px-3 gap-1.5 text-xs font-semibold shrink-0 transition-all ${
                      isCopied
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600'
                        : 'hover:bg-primary hover:text-primary-foreground hover:border-primary'
                    }`}
                    onClick={() => handleCopy(url, ch.id)}
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Link
                      </>
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 px-6 border-t bg-muted/20 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary shrink-0" />
            <span>Click any URL to select, or click Copy to share instantly.</span>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs px-4"
            onClick={() => onOpenChange(false)}
          >
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
