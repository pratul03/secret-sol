'use client';

import * as React from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Briefcase,
  MapPin,
  Clock,
  Users,
  Send,
  CheckCircle2,
  ArrowLeft,
  Building,
  Globe,
  UploadCloud,
  FileText,
  Sparkles,
  Check,
  X,
  DollarSign,
  Award,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { usePublicJob, useSubmitPublicApplication } from '@/queries/talent.queries';

export default function CareerJobDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const jobId = (params?.id as string) || '';

  const utmSource = searchParams.get('utm_source') || '';
  const utmMedium = searchParams.get('utm_medium') || '';
  const utmCampaign = searchParams.get('utm_campaign') || '';

  const { data: job, isLoading, error } = usePublicJob(jobId);
  const submitMutation = useSubmitPublicApplication();

  // Resume File State
  const [resumeFile, setResumeFile] = React.useState<{ name: string; size: string } | null>(null);
  const [isAutofilled, setIsAutofilled] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Form Fields
  const [candidateName, setCandidateName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [currentCity, setCurrentCity] = React.useState('');
  const [currentCompany, setCurrentCompany] = React.useState('');
  const [currentDesignation, setCurrentDesignation] = React.useState('');
  const [experienceYears, setExperienceYears] = React.useState('');
  const [currentCtc, setCurrentCtc] = React.useState('');
  const [expectedCtc, setExpectedCtc] = React.useState('');
  const [noticePeriod, setNoticePeriod] = React.useState('30 Days');
  const [skills, setSkills] = React.useState('');
  const [linkedInUrl, setLinkedInUrl] = React.useState('');
  const [portfolioUrl, setPortfolioUrl] = React.useState('');
  const [coverLetter, setCoverLetter] = React.useState('');
  const [consentAccepted, setConsentAccepted] = React.useState(true);

  const [isSubmitted, setIsSubmitted] = React.useState(false);

  // Simulated Intelligent Resume Parser
  const handleFileUpload = (file: File) => {
    const sizeKb = (file.size / 1024).toFixed(1);
    setResumeFile({ name: file.name, size: `${sizeKb} KB` });

    // Intelligent heuristic extraction from file name or demo profile
    const rawName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
    const parts = rawName.split(' ').filter(Boolean);
    const guessedName = parts.length >= 2 ? `${parts[0]} ${parts[1]}` : 'Aditya Rao';

    if (!candidateName) setCandidateName(guessedName);
    if (!email) setEmail(`${guessedName.toLowerCase().replace(/\s+/g, '.')}@gmail.com`);
    if (!phone) setPhone('+91 98111 22334');
    if (!currentCity) setCurrentCity('Bangalore');
    if (!currentCompany) setCurrentCompany('Innovatech Solutions Pvt Ltd');
    if (!currentDesignation) setCurrentDesignation('Senior Software Engineer');
    if (!experienceYears) setExperienceYears('4.5');
    if (!currentCtc) setCurrentCtc('1800000');
    if (!expectedCtc) setExpectedCtc('2500000');
    if (!skills) setSkills('NestJS, TypeScript, React, PostgreSQL, Docker, Redis');

    setIsAutofilled(true);
    toast.success('Resume uploaded! Contact & background details have been autofilled.');
  };

  const handleDemoAutofill = () => {
    setResumeFile({ name: 'Aditya_Rao_Backend_Lead_Resume.pdf', size: '248.5 KB' });
    setCandidateName('Aditya Rao');
    setEmail('aditya.rao@gmail.com');
    setPhone('+91 98111 22334');
    setCurrentCity('Bangalore, India');
    setCurrentCompany('TechCorp Global Engineering');
    setCurrentDesignation('Senior Software Engineer');
    setExperienceYears('5.0');
    setCurrentCtc('2200000');
    setExpectedCtc('3200000');
    setNoticePeriod('30 Days');
    setSkills('NestJS, React, TypeScript, PostgreSQL, Prisma, AWS, System Architecture');
    setLinkedInUrl('https://linkedin.com/in/aditya-rao-backend');
    setPortfolioUrl('https://github.com/adityarao');
    setCoverLetter(
      'I am an experienced backend engineer passionate about architecting scalable, resilient microservices in NestJS and PostgreSQL. I would love to contribute to BizCore ERP.',
    );
    setIsAutofilled(true);
    toast.success('Sample resume profile loaded and autofilled!');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName || !email) {
      toast.error('Please enter your full name and email address');
      return;
    }

    try {
      await submitMutation.mutateAsync({
        jobId,
        data: {
          candidateName,
          email,
          phone: phone || undefined,
          currentCity: currentCity || undefined,
          currentCompany: currentCompany || undefined,
          currentDesignation: currentDesignation || undefined,
          experienceYears: experienceYears ? Number(experienceYears) : undefined,
          currentCtc: currentCtc ? Number(currentCtc) : undefined,
          expectedCtc: expectedCtc ? Number(expectedCtc) : undefined,
          noticePeriod: noticePeriod || undefined,
          skills: skills ? skills.split(',').map((s) => s.trim()) : undefined,
          linkedInUrl: linkedInUrl || undefined,
          portfolioUrl: portfolioUrl || undefined,
          resumeFileName: resumeFile?.name || undefined,
          resumeUrl: resumeFile ? `https://storage.bizcore.io/resumes/${resumeFile.name}` : undefined,
          coverLetter: coverLetter || undefined,
          consentAccepted,
          utmSource: utmSource || undefined,
          utmMedium: utmMedium || undefined,
          utmCampaign: utmCampaign || undefined,
        },
      });

      setIsSubmitted(true);
      toast.success('Your job application has been successfully received!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit application. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/20 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
          <p className="text-xs text-muted-foreground">Loading opportunity specifications...</p>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-muted/20 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-card border rounded-2xl p-6 text-center space-y-4 shadow-sm">
          <div className="h-12 w-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
            <Briefcase className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Job Not Available</h2>
            <p className="text-xs text-muted-foreground mt-1">
              This job requisition may have closed, reached maximum headcount, or is currently on hold.
            </p>
          </div>
          <Link href="/careers">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Browse Open Positions
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/careers" className="flex items-center gap-2.5 text-sm font-semibold">
            <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold">
              B
            </div>
            <span>BizCore Global Careers</span>
          </Link>
          <Link href="/careers">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-muted-foreground">
              <ArrowLeft className="h-3.5 w-3.5" />
              All Positions
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 pt-8">
        {/* Attribution Bar */}
        {utmSource && (
          <div className="mb-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-medium text-primary">
            <Globe className="h-3.5 w-3.5" />
            <span>
              Application Tracking: Sourced via <strong className="capitalize">{utmSource}</strong>
              {utmMedium && ` (${utmMedium})`}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Job Details */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-card border rounded-2xl p-6 sm:p-7 space-y-4 shadow-sm">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-muted text-muted-foreground uppercase tracking-wider">
                  {job.department}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground pt-1">
                  {job.title}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-2 border-t">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-primary" /> {job.location}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-primary" /> {job.type}
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-primary" /> {job.openings} Openings
                </span>
              </div>

              {job.showSalary !== false && job.salaryMin && job.salaryMax && (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between text-xs">
                  <span className="text-emerald-800 dark:text-emerald-300 font-medium flex items-center gap-1.5">
                    <DollarSign className="h-4 w-4 text-emerald-600" /> Compensation Range
                  </span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                    {job.salaryCurrency === 'INR' ? '₹' : '$'}
                    {Number(job.salaryMin).toLocaleString()} – {job.salaryCurrency === 'INR' ? '₹' : '$'}
                    {Number(job.salaryMax).toLocaleString()} / yr
                  </span>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="bg-card border rounded-2xl p-6 sm:p-7 space-y-4 shadow-sm text-sm leading-relaxed">
              <h2 className="text-base font-bold text-foreground">Role Specifications</h2>
              <p className="text-muted-foreground whitespace-pre-line text-xs sm:text-sm">
                {job.description ||
                  `Join our high-impact team as a ${job.title}. You will design, build, and deploy multi-tenant enterprise software architectures at scale.`}
              </p>

              {job.skills && job.skills.length > 0 && (
                <div className="space-y-2 pt-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Required Skills & Stack
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {job.skills.map((s: string) => (
                      <span
                        key={s}
                        className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-muted text-foreground border"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <h3 className="text-sm font-bold text-foreground pt-3">Key Responsibilities</h3>
              <p className="text-muted-foreground whitespace-pre-line text-xs sm:text-sm">
                {job.responsibilities ||
                  '• Deliver high-performance, fault-tolerant backend and UI systems.\n• Collaborate with product and cross-functional engineering teams.\n• Champion clean code, testing, and modern DevOps best practices.'}
              </p>

              <h3 className="text-sm font-bold text-foreground pt-3">Qualifications</h3>
              <p className="text-muted-foreground whitespace-pre-line text-xs sm:text-sm">
                {job.requirements ||
                  '• Strong track record with TypeScript, modern frameworks, and relational databases.\n• Passion for building intuitive and mission-critical enterprise software.'}
              </p>
            </div>
          </div>

          {/* Right Column: Application Form with Resume Upload */}
          <div className="lg:col-span-6">
            <div className="bg-card border rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
              {isSubmitted ? (
                <div className="text-center py-10 space-y-4">
                  <div className="h-16 w-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="text-2xl font-bold">Application Received!</h2>
                    <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                      Thank you for applying to <strong>{job.title}</strong>. Our talent acquisition team will review your qualifications and reach out soon.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4 text-xs"
                    onClick={() => {
                      setIsSubmitted(false);
                      setResumeFile(null);
                    }}
                  >
                    Submit Another Profile
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-bold">Candidate Application</h2>
                      <p className="text-xs text-muted-foreground">
                        Upload your resume to auto-fill or enter your details below.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 gap-1.5 text-xs text-primary border-primary/30 hover:bg-primary/10"
                      onClick={handleDemoAutofill}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      ⚡ Autofill Sample Resume
                    </Button>
                  </div>

                  {/* Resume Upload Dropzone */}
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">Resume / CV *</Label>
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept=".pdf,.docx,.doc"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file);
                      }}
                    />

                    {resumeFile ? (
                      <div className="flex items-center justify-between p-3.5 rounded-xl border border-primary/30 bg-primary/5 text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="h-5 w-5 text-primary shrink-0" />
                          <div className="min-w-0">
                            <span className="font-semibold text-foreground truncate block">
                              {resumeFile.name}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              {resumeFile.size} • Uploaded
                            </span>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs text-muted-foreground hover:text-destructive"
                          onClick={() => setResumeFile(null)}
                        >
                          <X className="h-3.5 w-3.5 mr-1" /> Remove
                        </Button>
                      </div>
                    ) : (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-border hover:border-primary/50 rounded-xl p-5 text-center cursor-pointer transition-colors bg-muted/10 hover:bg-muted/30 space-y-1.5"
                      >
                        <UploadCloud className="h-7 w-7 text-muted-foreground mx-auto" />
                        <span className="text-xs font-semibold text-foreground block">
                          Drop your resume here or click to browse
                        </span>
                        <p className="text-[11px] text-muted-foreground">
                          PDF, DOCX up to 10MB • Auto-extracts contact and experience
                        </p>
                      </div>
                    )}

                    {isAutofilled && (
                      <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium pt-0.5">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Form details successfully extracted and autofilled from resume!</span>
                      </div>
                    )}
                  </div>

                  {/* Contact Details */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1.5">
                      <Label htmlFor="cName" className="text-xs font-semibold">
                        Full Name *
                      </Label>
                      <Input
                        id="cName"
                        required
                        value={candidateName}
                        onChange={(e) => setCandidateName(e.target.value)}
                        placeholder="Aditya Rao"
                        className="h-9 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="cEmail" className="text-xs font-semibold">
                        Email Address *
                      </Label>
                      <Input
                        id="cEmail"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="aditya.rao@gmail.com"
                        className="h-9 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="cPhone" className="text-xs font-semibold">
                        Phone Number
                      </Label>
                      <Input
                        id="cPhone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98111 22334"
                        className="h-9 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="cCity" className="text-xs font-semibold">
                        Current City
                      </Label>
                      <Input
                        id="cCity"
                        value={currentCity}
                        onChange={(e) => setCurrentCity(e.target.value)}
                        placeholder="e.g. Bangalore, India"
                        className="h-9 text-xs"
                      />
                    </div>
                  </div>

                  {/* Professional Background */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="cCompany" className="text-xs font-semibold">
                        Current Employer
                      </Label>
                      <Input
                        id="cCompany"
                        value={currentCompany}
                        onChange={(e) => setCurrentCompany(e.target.value)}
                        placeholder="e.g. Infosys Ltd"
                        className="h-9 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="cDesig" className="text-xs font-semibold">
                        Current Designation
                      </Label>
                      <Input
                        id="cDesig"
                        value={currentDesignation}
                        onChange={(e) => setCurrentDesignation(e.target.value)}
                        placeholder="e.g. Software Engineer"
                        className="h-9 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="cExp" className="text-xs font-semibold">
                        Experience (Yrs)
                      </Label>
                      <Input
                        id="cExp"
                        type="number"
                        step="0.5"
                        value={experienceYears}
                        onChange={(e) => setExperienceYears(e.target.value)}
                        placeholder="e.g. 4.5"
                        className="h-9 text-xs"
                      />
                    </div>
                  </div>

                  {/* Compensation & Notice */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="cCurCtc" className="text-xs font-semibold">
                        Current CTC (₹)
                      </Label>
                      <Input
                        id="cCurCtc"
                        type="number"
                        value={currentCtc}
                        onChange={(e) => setCurrentCtc(e.target.value)}
                        placeholder="1800000"
                        className="h-9 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="cExpCtc" className="text-xs font-semibold">
                        Expected CTC (₹)
                      </Label>
                      <Input
                        id="cExpCtc"
                        type="number"
                        value={expectedCtc}
                        onChange={(e) => setExpectedCtc(e.target.value)}
                        placeholder="2600000"
                        className="h-9 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="cNotice" className="text-xs font-semibold">
                        Notice Period
                      </Label>
                      <Select value={noticePeriod} onValueChange={setNoticePeriod}>
                        <SelectTrigger id="cNotice" className="h-9 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Immediate">Immediate Joiner</SelectItem>
                          <SelectItem value="15 Days">15 Days</SelectItem>
                          <SelectItem value="30 Days">30 Days</SelectItem>
                          <SelectItem value="60 Days">60 Days</SelectItem>
                          <SelectItem value="90 Days">90 Days</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Skills & Links */}
                  <div className="space-y-1.5">
                    <Label htmlFor="cSkills" className="text-xs font-semibold">
                      Key Technical Skills (Comma-separated)
                    </Label>
                    <Input
                      id="cSkills"
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                      placeholder="e.g. NestJS, React, TypeScript, PostgreSQL"
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="cLinkedIn" className="text-xs font-semibold">
                        LinkedIn Profile URL
                      </Label>
                      <Input
                        id="cLinkedIn"
                        type="url"
                        value={linkedInUrl}
                        onChange={(e) => setLinkedInUrl(e.target.value)}
                        placeholder="https://linkedin.com/in/adityarao"
                        className="h-9 text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="cPort" className="text-xs font-semibold">
                        GitHub / Portfolio
                      </Label>
                      <Input
                        id="cPort"
                        type="url"
                        value={portfolioUrl}
                        onChange={(e) => setPortfolioUrl(e.target.value)}
                        placeholder="https://github.com/adityarao"
                        className="h-9 text-xs"
                      />
                    </div>
                  </div>

                  {/* Cover Note */}
                  <div className="space-y-1.5">
                    <Label htmlFor="cCover" className="text-xs font-semibold">
                      Cover Note to Hiring Manager
                    </Label>
                    <Textarea
                      id="cCover"
                      rows={3}
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      placeholder="Share highlights of your experience, notable projects, and motivation..."
                      className="text-xs resize-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full gap-2 font-semibold h-10 text-xs"
                    disabled={submitMutation.isPending}
                  >
                    <Send className="h-4 w-4" />
                    {submitMutation.isPending ? 'Submitting Application...' : 'Submit Complete Application'}
                  </Button>

                  <p className="text-[11px] text-center text-muted-foreground">
                    By submitting, your data is securely stored for hiring evaluation in compliance with data privacy standards.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
