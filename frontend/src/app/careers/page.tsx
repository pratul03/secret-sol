'use client';

import * as React from 'react';
import Link from 'next/link';
import { Briefcase, MapPin, Clock, Users, Search, ArrowRight, Building } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { usePublicJobs } from '@/queries/talent.queries';

export default function CareersIndexPage() {
  const { data: jobs = [], isLoading } = usePublicJobs();
  const [search, setSearch] = React.useState('');
  const [selectedDept, setSelectedDept] = React.useState('ALL');

  const departments = React.useMemo(() => {
    const set = new Set<string>();
    jobs.forEach((j) => {
      if (j.department) set.add(j.department);
    });
    return Array.from(set);
  }, [jobs]);

  const filteredJobs = React.useMemo(() => {
    return jobs.filter((j) => {
      const matchSearch =
        j.title.toLowerCase().includes(search.toLowerCase()) ||
        (j.department && j.department.toLowerCase().includes(search.toLowerCase())) ||
        (j.location && j.location.toLowerCase().includes(search.toLowerCase()));

      const matchDept = selectedDept === 'ALL' || j.department === selectedDept;

      return matchSearch && matchDept;
    });
  }, [jobs, search, selectedDept]);

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      {/* Hero Header */}
      <header className="border-b bg-card">
        <div className="max-w-5xl mx-auto px-4 py-12 sm:py-16 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
            <Building className="h-3.5 w-3.5" />
            We Are Hiring Across Teams
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Build the Future of Enterprise ERP
          </h1>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-muted-foreground leading-relaxed">
            Join our mission to empower modern enterprises with high-performance, intelligent operational software. Explore our open roles below.
          </p>

          {/* Search Bar */}
          <div className="max-w-md mx-auto pt-4 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="h-4 w-4 absolute left-3 top-2.5 text-muted-foreground" />
              <Input
                placeholder="Search jobs by title, department, or location..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-10 text-xs"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 pt-8 space-y-6">
        {/* Department Filters */}
        {departments.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pb-2">
            <Button
              size="sm"
              variant={selectedDept === 'ALL' ? 'default' : 'outline'}
              className="h-8 text-xs rounded-full"
              onClick={() => setSelectedDept('ALL')}
            >
              All Departments ({jobs.length})
            </Button>
            {departments.map((dept) => (
              <Button
                key={dept}
                size="sm"
                variant={selectedDept === dept ? 'default' : 'outline'}
                className="h-8 text-xs rounded-full"
                onClick={() => setSelectedDept(dept)}
              >
                {dept}
              </Button>
            ))}
          </div>
        )}

        {/* Job Cards */}
        {isLoading ? (
          <div className="text-center py-16 space-y-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
            <p className="text-xs text-muted-foreground">Fetching open career opportunities...</p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="text-center py-16 bg-card border rounded-2xl p-8 space-y-3 shadow-sm">
            <Briefcase className="h-10 w-10 text-muted-foreground mx-auto" />
            <h3 className="text-base font-semibold">No open roles found</h3>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              We don&apos;t have any open openings matching your search criteria right now. Check back soon!
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredJobs.map((job) => (
              <div
                key={job.id}
                className="bg-card border rounded-xl p-5 hover:border-primary/50 transition-colors shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-muted text-muted-foreground">
                      {job.department}
                    </span>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {job.type}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-foreground truncate">{job.title}</h3>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground pt-0.5">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-primary" /> {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-primary" /> {job.openings} Openings
                    </span>
                  </div>
                </div>

                <Link href={`/careers/${job.id}`}>
                  <Button size="sm" className="gap-1.5 text-xs shrink-0 w-full sm:w-auto">
                    View Role & Apply
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
