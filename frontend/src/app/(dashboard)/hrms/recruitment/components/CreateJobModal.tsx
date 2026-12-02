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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CustomDateCalendar } from '@/components/custom';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { JobRequisitionItem } from '@/types/modules.types';
import { toast } from 'sonner';
import {
  Briefcase,
  Layers,
  Sparkles,
  DollarSign,
  Plus,
  X,
  FileText,
  Calendar,
} from 'lucide-react';
import { useCreateJobRequisition } from '@/queries/talent.queries';
import { useDepartments, useDesignations } from '@/queries/hrms.queries';

interface CreateJobModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function CreateJobModal({ open, onOpenChange, onSuccess }: CreateJobModalProps) {
  const createJobMutation = useCreateJobRequisition();
  const { data: deptData } = useDepartments();
  const { data: desigData } = useDesignations();

  const [activeTab, setActiveTab] = React.useState('overview');

  // Overview
  const [title, setTitle] = React.useState('');
  const [department, setDepartment] = React.useState('Engineering');
  const [designation, setDesignation] = React.useState('');
  const [location, setLocation] = React.useState('Bangalore (Hybrid)');
  const [workMode, setWorkMode] = React.useState('HYBRID');
  const [type, setType] = React.useState('Full Time');
  const [openings, setOpenings] = React.useState('2');
  const [description, setDescription] = React.useState('');

  // Requirements & Skills
  const [expMin, setExpMin] = React.useState('2');
  const [expMax, setExpMax] = React.useState('6');
  const [skills, setSkills] = React.useState<string[]>(['React', 'NestJS', 'PostgreSQL']);
  const [skillInput, setSkillInput] = React.useState('');
  const [responsibilities, setResponsibilities] = React.useState('');
  const [requirements, setRequirements] = React.useState('');
  const [benefits, setBenefits] = React.useState('');

  // Compensation & Settings
  const [salaryCurrency, setSalaryCurrency] = React.useState('INR');
  const [salaryMin, setSalaryMin] = React.useState('1500000');
  const [salaryMax, setSalaryMax] = React.useState('2800000');
  const [showSalary, setShowSalary] = React.useState(true);
  const [deadline, setDeadline] = React.useState('2026-06-30');
  const [status, setStatus] = React.useState<'PUBLISHED' | 'DRAFT'>('PUBLISHED');

  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills((prev) => prev.filter((s) => s !== skill));
  };

  const handlePrefillTemplate = () => {
    setTitle('Staff Distributed Systems Engineer');
    setDepartment('Engineering');
    setDesignation('Senior Backend Engineer');
    setLocation('Bangalore (Hybrid)');
    setWorkMode('HYBRID');
    setType('Full Time');
    setOpenings('3');
    setDescription(
      'We are looking for a Staff Engineer to lead architecture across our distributed ERP event pipelines, database partitioning, and real-time ledger accounting engines.',
    );
    setExpMin('5');
    setExpMax('10');
    setSkills(['NestJS', 'Prisma', 'PostgreSQL', 'Redis', 'Kafka', 'System Design']);
    setResponsibilities(
      '• Architect resilient microservices handling high-throughput financial transactions.\n• Lead technical design reviews and mentor senior engineering staff.\n• Optimize multi-tenant database indexing and partition strategies.',
    );
    setRequirements(
      '• 5+ years building and deploying mission-critical distributed systems.\n• Expert mastery of Node.js/NestJS, TypeScript, and SQL performance tuning.\n• Deep familiarity with Docker, Kubernetes, and CI/CD pipelines.',
    );
    setBenefits('• Top-of-market compensation with competitive ESOPs\n• Comprehensive family healthcare & term insurance\n• ₹1,50,000 annual learning & conference stipend');
    setSalaryCurrency('INR');
    setSalaryMin('3500000');
    setSalaryMax('5500000');
    setShowSalary(true);
    toast.success('Sample job requisition template loaded');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Job title is required');
      setActiveTab('overview');
      return;
    }

    try {
      await createJobMutation.mutateAsync({
        title,
        department,
        designation: designation || undefined,
        location,
        type,
        openings: Number(openings) || 1,
        description,
        status,
      });

      toast.success('Job requisition published with syndication magic links!');
      onOpenChange(false);
      onSuccess?.();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to publish job requisition');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 gap-0 rounded-2xl border bg-card shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b bg-muted/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold tracking-tight text-foreground">
                Create Job Requisition
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Define specifications, compensation, requirements, and syndication tracking.
              </DialogDescription>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs text-primary border-primary/30 hover:bg-primary/10"
            onClick={handlePrefillTemplate}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Prefill Template
          </Button>
        </div>

        <form onSubmit={handleSubmit}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="px-6 pt-3 border-b bg-card">
              <TabsList className="grid grid-cols-3 max-w-md h-9">
                <TabsTrigger value="overview" className="text-xs gap-1.5">
                  <Briefcase className="h-3.5 w-3.5" /> Role Overview
                </TabsTrigger>
                <TabsTrigger value="skills" className="text-xs gap-1.5">
                  <Layers className="h-3.5 w-3.5" /> Skills & Scope
                </TabsTrigger>
                <TabsTrigger value="compensation" className="text-xs gap-1.5">
                  <DollarSign className="h-3.5 w-3.5" /> Pay & Visibility
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="p-6 space-y-4">
              {/* Tab 1: Overview */}
              <TabsContent value="overview" className="mt-0 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="title" className="text-xs font-semibold">
                    Job Title *
                  </Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Senior Backend Engineer (NestJS / Prisma)"
                    required
                    className="h-9 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="dept" className="text-xs font-semibold">
                      Department
                    </Label>
                    <Select value={department} onValueChange={setDepartment}>
                      <SelectTrigger id="dept" className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {deptData && deptData.length > 0 ? (
                          deptData.map((d: any) => (
                            <SelectItem key={d.id} value={d.name}>
                              {d.name}
                            </SelectItem>
                          ))
                        ) : (
                          <>
                            <SelectItem value="Engineering">Engineering</SelectItem>
                            <SelectItem value="Product & Design">Product & Design</SelectItem>
                            <SelectItem value="Sales & BD">Sales & BD</SelectItem>
                            <SelectItem value="Finance & Accounts">Finance & Accounts</SelectItem>
                            <SelectItem value="Human Resources">Human Resources</SelectItem>
                          </>
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="openings" className="text-xs font-semibold">
                      Headcount Target
                    </Label>
                    <Input
                      id="openings"
                      type="number"
                      min="1"
                      value={openings}
                      onChange={(e) => setOpenings(e.target.value)}
                      className="h-9 text-xs"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="workMode" className="text-xs font-semibold">
                      Work Mode
                    </Label>
                    <Select value={workMode} onValueChange={setWorkMode}>
                      <SelectTrigger id="workMode" className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="HYBRID">Hybrid</SelectItem>
                        <SelectItem value="REMOTE">Remote</SelectItem>
                        <SelectItem value="ON_SITE">On-site</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="type" className="text-xs font-semibold">
                      Employment Type
                    </Label>
                    <Select value={type} onValueChange={setType}>
                      <SelectTrigger id="type" className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Full Time">Full Time</SelectItem>
                        <SelectItem value="Contract">Contract</SelectItem>
                        <SelectItem value="Internship">Internship</SelectItem>
                        <SelectItem value="Part Time">Part Time</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="location" className="text-xs font-semibold">
                      Location
                    </Label>
                    <Input
                      id="location"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Bangalore, India"
                      className="h-9 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="description" className="text-xs font-semibold">
                    Role Summary & Objective
                  </Label>
                  <Textarea
                    id="description"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Briefly describe what this position aims to achieve..."
                    className="text-xs resize-none"
                  />
                </div>
              </TabsContent>

              {/* Tab 2: Skills & Scope */}
              <TabsContent value="skills" className="mt-0 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="expMin" className="text-xs font-semibold">
                      Min Experience (Years)
                    </Label>
                    <Input
                      id="expMin"
                      type="number"
                      min="0"
                      value={expMin}
                      onChange={(e) => setExpMin(e.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="expMax" className="text-xs font-semibold">
                      Max Experience (Years)
                    </Label>
                    <Input
                      id="expMax"
                      type="number"
                      min="0"
                      value={expMax}
                      onChange={(e) => setExpMax(e.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>
                </div>

                {/* Key Skills */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Core Competencies & Skills</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSkill();
                        }
                      }}
                      placeholder="Type skill and press Enter..."
                      className="h-8 text-xs flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 text-xs gap-1"
                      onClick={handleAddSkill}
                    >
                      <Plus className="h-3.5 w-3.5" /> Add
                    </Button>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill)}
                          className="hover:text-destructive transition-colors ml-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="responsibilities" className="text-xs font-semibold">
                    Core Responsibilities (One per line)
                  </Label>
                  <Textarea
                    id="responsibilities"
                    rows={3}
                    value={responsibilities}
                    onChange={(e) => setResponsibilities(e.target.value)}
                    placeholder="• Lead architecture design..."
                    className="text-xs resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="requirements" className="text-xs font-semibold">
                    Mandatory Qualifications & Requirements
                  </Label>
                  <Textarea
                    id="requirements"
                    rows={3}
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder="• 4+ years software development experience..."
                    className="text-xs resize-none"
                  />
                </div>
              </TabsContent>

              {/* Tab 3: Compensation & Visibility */}
              <TabsContent value="compensation" className="mt-0 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="currency" className="text-xs font-semibold">
                      Currency
                    </Label>
                    <Select value={salaryCurrency} onValueChange={setSalaryCurrency}>
                      <SelectTrigger id="currency" className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="INR">INR (₹)</SelectItem>
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                        <SelectItem value="GBP">GBP (£)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="salMin" className="text-xs font-semibold">
                      Min Annual CTC
                    </Label>
                    <Input
                      id="salMin"
                      type="number"
                      value={salaryMin}
                      onChange={(e) => setSalaryMin(e.target.value)}
                      placeholder="e.g. 1500000"
                      className="h-9 text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="salMax" className="text-xs font-semibold">
                      Max Annual CTC
                    </Label>
                    <Input
                      id="salMax"
                      type="number"
                      value={salaryMax}
                      onChange={(e) => setSalaryMax(e.target.value)}
                      placeholder="e.g. 2800000"
                      className="h-9 text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-xl border bg-muted/20">
                  <div className="space-y-0.5">
                    <Label className="text-xs font-semibold cursor-pointer">
                      Show Salary Range on Public Portal
                    </Label>
                    <p className="text-[11px] text-muted-foreground">
                      Increases application conversion rates by displaying pay brackets upfront.
                    </p>
                  </div>
                  <Switch checked={showSalary} onCheckedChange={setShowSalary} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="deadline" className="text-xs font-semibold">
                      Application Closing Date
                    </Label>
                    <CustomDateCalendar
                      value={deadline}
                      onChange={(d) => {
                        if (d instanceof Date) {
                          const yyyy = d.getFullYear();
                          const mm = String(d.getMonth() + 1).padStart(2, '0');
                          const dd = String(d.getDate()).padStart(2, '0');
                          setDeadline(`${yyyy}-${mm}-${dd}`);
                        } else {
                          setDeadline('');
                        }
                      }}
                      placeholder="Select closing date"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="status" className="text-xs font-semibold">
                      Publishing Status
                    </Label>
                    <Select
                      value={status}
                      onValueChange={(v: any) => setStatus(v)}
                    >
                      <SelectTrigger id="status" className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PUBLISHED">Published (Active)</SelectItem>
                        <SelectItem value="DRAFT">Save as Draft</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </TabsContent>
            </div>

            <DialogFooter className="p-4 px-6 border-t bg-muted/20 flex items-center justify-between">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 text-xs"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <div className="flex items-center gap-2">
                {activeTab !== 'compensation' ? (
                  <Button
                    type="button"
                    size="sm"
                    className="h-9 text-xs"
                    onClick={() => {
                      if (activeTab === 'overview') setActiveTab('skills');
                      else if (activeTab === 'skills') setActiveTab('compensation');
                    }}
                  >
                    Next Step →
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    size="sm"
                    className="h-9 text-xs gap-1.5 font-semibold"
                    disabled={createJobMutation.isPending}
                  >
                    <Briefcase className="h-3.5 w-3.5" />
                    {createJobMutation.isPending ? 'Publishing...' : 'Publish Job Requisition'}
                  </Button>
                )}
              </div>
            </DialogFooter>
          </Tabs>
        </form>
      </DialogContent>
    </Dialog>
  );
}
