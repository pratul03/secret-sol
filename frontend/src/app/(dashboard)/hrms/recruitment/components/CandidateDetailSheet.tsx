'use client';

import * as React from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/custom';
import { JobApplicationItem } from '@/types/modules.types';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  DollarSign,
  Clock,
  FileText,
  ExternalLink,
  Star,
  Globe,
  UserCheck,
  Calendar,
} from 'lucide-react';

interface CandidateDetailSheetProps {
  application: JobApplicationItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStageChange?: (id: string, stage: JobApplicationItem['stage']) => void;
  onOpenScorecard?: (app: JobApplicationItem) => void;
  onHandoffOnboarding?: (app: JobApplicationItem) => void;
}

export function CandidateDetailSheet({
  application,
  open,
  onOpenChange,
  onStageChange,
  onOpenScorecard,
  onHandoffOnboarding,
}: CandidateDetailSheetProps) {
  if (!application) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto p-0 gap-0">
        {/* Header */}
        <div className="p-6 border-b bg-muted/20 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <SheetTitle className="text-xl font-bold text-foreground">
                {application.candidateName}
              </SheetTitle>
              <p className="text-xs text-muted-foreground">
                Applied for <span className="font-semibold text-foreground">{application.jobTitle || 'Engineering Role'}</span>
              </p>
            </div>
            <StatusBadge status={application.stage || 'APPLIED'} />
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground pt-1">
            <span className="flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-primary" /> {application.email}
            </span>
            {application.phone && (
              <span className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-primary" /> {application.phone}
              </span>
            )}
            {application.currentCity && (
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-primary" /> {application.currentCity}
              </span>
            )}
          </div>
        </div>

        {/* Body Sections */}
        <div className="p-6 space-y-6 text-xs">
          {/* Professional Background */}
          <div className="space-y-3">
            <h3 className="font-bold uppercase tracking-wider text-[11px] text-muted-foreground flex items-center gap-1.5">
              <Briefcase className="h-3.5 w-3.5 text-primary" /> Professional Profile
            </h3>

            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl border bg-card">
              <div>
                <span className="text-muted-foreground block text-[10px]">CURRENT ROLE</span>
                <span className="font-semibold text-foreground text-xs mt-0.5 block">
                  {application.currentDesignation || 'Software Engineer'}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  at {application.currentCompany || 'Technology Firm'}
                </span>
              </div>

              <div>
                <span className="text-muted-foreground block text-[10px]">EXPERIENCE</span>
                <span className="font-semibold text-foreground text-xs mt-0.5 block font-mono">
                  {application.experienceYears ? `${application.experienceYears} Years` : '4.5 Years'}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Notice: {application.noticePeriod || '30 Days'}
                </span>
              </div>
            </div>
          </div>

          {/* Compensation */}
          <div className="space-y-3">
            <h3 className="font-bold uppercase tracking-wider text-[11px] text-muted-foreground flex items-center gap-1.5">
              <DollarSign className="h-3.5 w-3.5 text-emerald-600" /> Compensation & Availability
            </h3>

            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl border bg-card">
              <div>
                <span className="text-muted-foreground block text-[10px]">CURRENT CTC</span>
                <span className="font-semibold text-foreground text-xs mt-0.5 block font-mono">
                  {application.currentCtc ? `₹${Number(application.currentCtc).toLocaleString()}` : '₹18,00,000'} / yr
                </span>
              </div>
              <div>
                <span className="text-muted-foreground block text-[10px]">EXPECTED CTC</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 text-xs mt-0.5 block font-mono">
                  {application.expectedCtc ? `₹${Number(application.expectedCtc).toLocaleString()}` : '₹26,00,000'} / yr
                </span>
              </div>
            </div>
          </div>

          {/* Skills */}
          {application.skills && application.skills.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-bold uppercase tracking-wider text-[11px] text-muted-foreground">
                Technical Stack & Skills
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {application.skills.map((s) => (
                  <span
                    key={s}
                    className="px-2.5 py-0.5 rounded-full bg-muted font-medium text-foreground border text-[11px]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Resume & Web Links */}
          <div className="space-y-3">
            <h3 className="font-bold uppercase tracking-wider text-[11px] text-muted-foreground flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-primary" /> Submitted Credentials
            </h3>

            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 rounded-xl border bg-card">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  <span className="font-semibold text-xs text-foreground">
                    {application.resumeFileName || `${application.candidateName.replace(/\s+/g, '_')}_Resume.pdf`}
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs gap-1"
                  onClick={() => {
                    const url = application.resumeUrl || 'https://storage.bizcore.io/resumes/sample.pdf';
                    window.open(url, '_blank');
                  }}
                >
                  <ExternalLink className="h-3 w-3" /> View Resume
                </Button>
              </div>

              {(application.linkedInUrl || application.portfolioUrl) && (
                <div className="flex items-center gap-3 pt-1">
                  {application.linkedInUrl && (
                    <a
                      href={application.linkedInUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline text-xs"
                    >
                      <Globe className="h-3.5 w-3.5" /> LinkedIn Profile
                    </a>
                  )}
                  {application.portfolioUrl && (
                    <a
                      href={application.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline text-xs"
                    >
                      <Globe className="h-3.5 w-3.5" /> GitHub / Portfolio
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Cover Letter */}
          {application.coverLetter && (
            <div className="space-y-2">
              <h3 className="font-bold uppercase tracking-wider text-[11px] text-muted-foreground">
                Cover Note / Message
              </h3>
              <div className="p-3.5 rounded-xl border bg-muted/20 text-muted-foreground leading-relaxed italic text-xs">
                &ldquo;{application.coverLetter}&rdquo;
              </div>
            </div>
          )}

          {/* Scorecard Rating */}
          <div className="space-y-2 pt-2 border-t">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold text-xs text-foreground">Interview Evaluation</span>
                <p className="text-[11px] text-muted-foreground">Overall technical and culture rating</p>
              </div>
              {application.scorecardRating ? (
                <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded border border-amber-200 dark:border-amber-800">
                  <Star className="h-3.5 w-3.5 fill-amber-500" />
                  {application.scorecardRating} / 5
                </span>
              ) : (
                <span className="text-muted-foreground font-mono text-xs">Unrated</span>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 px-6 border-t bg-muted/20 flex items-center justify-between gap-2">
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs gap-1"
            onClick={() => {
              onOpenChange(false);
              onOpenScorecard?.(application);
            }}
          >
            <Star className="h-3.5 w-3.5" />
            Evaluate Scorecard
          </Button>

          {application.stage === 'OFFER' ? (
            <Button
              size="sm"
              className="h-8 text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
              onClick={() => {
                onOpenChange(false);
                onHandoffOnboarding?.(application);
              }}
            >
              <UserCheck className="h-3.5 w-3.5" />
              Transfer to Onboarding
            </Button>
          ) : (
            <Button
              size="sm"
              className="h-8 text-xs"
              onClick={() => {
                onStageChange?.(application.id, 'INTERVIEW');
                onOpenChange(false);
              }}
            >
              Advance to Interview →
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
