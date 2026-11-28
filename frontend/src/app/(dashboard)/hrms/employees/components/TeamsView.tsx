'use client';

import * as React from 'react';
import { TeamItem, EmployeeItem } from '@/types/modules.types';
import { Button } from '@/components/ui/button';
import {
  Users2,
  Plus,
  Shield,
  Building,
  MoreVertical,
  Edit2,
  Trash2,
  UserCheck,
  User,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TeamsViewProps {
  teams: TeamItem[];
  isLoading: boolean;
  onOpenCreate: () => void;
  onOpenEdit: (team: TeamItem) => void;
  onDeleteTeam: (team: TeamItem) => void;
  onSelectEmployee?: (emp: EmployeeItem) => void;
}

export function TeamsView({
  teams,
  isLoading,
  onOpenCreate,
  onOpenEdit,
  onDeleteTeam,
  onSelectEmployee,
}: TeamsViewProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-48 rounded-xl border bg-card/50 animate-pulse" />
        ))}
      </div>
    );
  }

  if (teams.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center border rounded-2xl bg-card/40 border-dashed">
        <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
          <Users2 className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-foreground">No Functional Teams Created</h3>
        <p className="text-xs text-muted-foreground max-w-sm mt-1 mb-4">
          Organize your employees into agile functional squads with dedicated team leads and cross-departmental coordination.
        </p>
        <Button onClick={onOpenCreate} size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          Create First Team
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-foreground">Functional Squads & Teams</h3>
          <p className="text-xs text-muted-foreground">
            Teams with designated leadership and active member headcount.
          </p>
        </div>
        <Button onClick={onOpenCreate} size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" />
          Add Team
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {teams.map((team) => {
          const members = team.members || [];
          const lead = team.teamLead;
          const deptName = team.department?.name || 'Cross-Functional';

          return (
            <div
              key={team.id}
              className="group rounded-2xl border bg-card hover:border-primary/40 hover:shadow-md transition-all duration-200 p-5 flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-primary/10 text-primary uppercase">
                      {team.code}
                    </span>
                    <h4 className="font-bold text-base text-foreground mt-1.5 group-hover:text-primary transition-colors">
                      {team.name}
                    </h4>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                      <Building className="h-3.5 w-3.5" />
                      {deptName}
                    </p>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onOpenEdit(team)}>
                        <Edit2 className="h-3.5 w-3.5 mr-2" />
                        Edit Squad
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => onDeleteTeam(team)}
                        className="text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-2" />
                        Remove Squad
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Description */}
                {team.description && (
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-4 bg-muted/30 p-2 rounded-lg">
                    {team.description}
                  </p>
                )}

                {/* Team Lead Card */}
                <div className="mb-4 p-2.5 rounded-xl border bg-muted/20 flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-8 w-8 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold text-xs shrink-0 ring-1 ring-primary/30">
                      {lead?.firstName?.[0] || <Shield className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">
                        Team Lead
                      </span>
                      <p className="font-semibold text-xs text-foreground truncate">
                        {lead ? `${lead.firstName} ${lead.lastName}` : 'Unassigned'}
                      </p>
                    </div>
                  </div>
                  {lead && (
                    <span className="font-mono text-[10px] text-muted-foreground px-1.5 py-0.5 rounded bg-background border">
                      {lead.employeeCode}
                    </span>
                  )}
                </div>
              </div>

              {/* Members Footer */}
              <div className="pt-3 border-t flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="flex -space-x-2 overflow-hidden">
                    {members.slice(0, 4).map((m, idx) => (
                      <div
                        key={m.id || idx}
                        title={`${m.firstName} ${m.lastName}`}
                        className="inline-block h-6 w-6 rounded-full ring-2 ring-background bg-secondary text-[10px] font-bold text-foreground flex items-center justify-center shrink-0"
                      >
                        {m.firstName?.[0] || 'U'}
                      </div>
                    ))}
                    {members.length > 4 && (
                      <div className="inline-block h-6 w-6 rounded-full ring-2 ring-background bg-muted text-[10px] font-bold text-muted-foreground flex items-center justify-center shrink-0">
                        +{members.length - 4}
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground font-medium ml-1">
                    {members.length} {members.length === 1 ? 'member' : 'members'}
                  </span>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs text-primary hover:bg-primary/10"
                  onClick={() => onOpenEdit(team)}
                >
                  Manage
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
