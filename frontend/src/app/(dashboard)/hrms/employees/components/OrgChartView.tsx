'use client';

import * as React from 'react';
import { EmployeeItem, HierarchyTreeNode } from '@/types/modules.types';
import {
  Network,
  User,
  ChevronDown,
  ChevronRight,
  Building,
  Mail,
  Shield,
  Search,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { StatusBadge } from '@/components/custom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface OrgChartViewProps {
  treeData: HierarchyTreeNode[];
  isLoading: boolean;
  onSelectEmployee?: (emp: EmployeeItem) => void;
}

interface OrgTreeNodeProps {
  node: HierarchyTreeNode;
  level: number;
  onSelectEmployee?: (emp: EmployeeItem) => void;
  searchTerm: string;
}

function OrgTreeNode({
  node,
  level,
  onSelectEmployee,
  searchTerm,
}: OrgTreeNodeProps) {
  const [isExpanded, setIsExpanded] = React.useState(true);
  const hasReports = Boolean(node.directReports && node.directReports.length > 0);

  const desigName =
    typeof node.designation === 'object'
      ? node.designation?.name
      : node.designation || 'Staff Member';

  const deptName =
    typeof node.department === 'object'
      ? node.department?.name
      : node.department || 'General';

  const teamName = node.team?.name;

  const matchesSearch = searchTerm
    ? `${node.firstName} ${node.lastName} ${node.employeeCode} ${desigName} ${deptName}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    : false;

  return (
    <div className="flex flex-col space-y-2">
      <div className="flex items-center gap-2 group">
        {/* Branch Lines Indentation */}
        {level > 0 && (
          <div className="flex items-center">
            <div className="w-5 h-px bg-border/80" />
          </div>
        )}

        {/* Collapsible Trigger */}
        {hasReports ? (
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="h-6 w-6 rounded-md border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition shrink-0 cursor-pointer"
            title={isExpanded ? 'Collapse team' : 'Expand team'}
          >
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </button>
        ) : (
          <div className="w-6 h-6 shrink-0 flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-border" />
          </div>
        )}

        {/* Node Card */}
        <div
          onClick={() => onSelectEmployee?.(node as unknown as EmployeeItem)}
          className={`flex-1 max-w-xl p-3 rounded-xl border bg-card transition-all duration-150 cursor-pointer flex items-center justify-between gap-3 ${
            matchesSearch
              ? 'ring-2 ring-primary border-primary bg-primary/5 shadow-md'
              : 'hover:border-primary/50 hover:shadow-sm'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0 ring-2 ring-primary/20">
              {node.avatar ? (
                <img
                  src={node.avatar}
                  alt={node.firstName}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                `${node.firstName?.[0] || ''}${node.lastName?.[0] || ''}`
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-xs text-foreground truncate hover:underline">
                  {node.firstName} {node.lastName}
                </span>
                <span className="font-mono text-[10px] text-muted-foreground px-1.5 py-0.5 rounded bg-muted">
                  {node.employeeCode}
                </span>
                {level === 0 && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 border border-amber-500/20">
                    EXECUTIVE
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                <span className="font-medium text-foreground/80 truncate">{desigName}</span>
                <span>•</span>
                <span className="truncate">{deptName}</span>
                {teamName && (
                  <>
                    <span>•</span>
                    <span className="text-primary truncate font-medium">{teamName}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {hasReports && (
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                {node.directReports.length} {node.directReports.length === 1 ? 'report' : 'reports'}
              </span>
            )}
            <StatusBadge status={node.status || 'ACTIVE'} />
          </div>
        </div>
      </div>

      {/* Children Tree Nodes */}
      {hasReports && isExpanded && (
        <div className="pl-6 border-l-2 border-border/60 ml-3 space-y-2 py-1">
          {node.directReports.map((child) => (
            <OrgTreeNode
              key={child.id}
              node={child}
              level={level + 1}
              onSelectEmployee={onSelectEmployee}
              searchTerm={searchTerm}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function OrgChartView({
  treeData,
  isLoading,
  onSelectEmployee,
}: OrgChartViewProps) {
  const [searchTerm, setSearchTerm] = React.useState('');

  if (isLoading) {
    return (
      <div className="p-8 text-center space-y-4">
        <div className="h-10 w-10 mx-auto rounded-full border-4 border-primary border-t-transparent animate-spin" />
        <p className="text-xs text-muted-foreground">Building organizational hierarchy tree...</p>
      </div>
    );
  }

  if (treeData.length === 0) {
    return (
      <div className="p-12 text-center border rounded-2xl bg-card/40 border-dashed">
        <Network className="h-10 w-10 text-muted-foreground mx-auto mb-2 opacity-50" />
        <h4 className="font-semibold text-sm text-foreground">No Reporting Hierarchy Data</h4>
        <p className="text-xs text-muted-foreground mt-1">
          Assign reporting managers to employees to visualize your enterprise reporting lines.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls & Search */}
      <div className="flex items-center justify-between gap-4 flex-wrap bg-card p-4 rounded-xl border">
        <div className="flex items-center gap-2">
          <Network className="h-5 w-5 text-primary" />
          <div>
            <h3 className="text-sm font-semibold text-foreground">Reporting Manager Hierarchy</h3>
            <p className="text-xs text-muted-foreground">
              Tree view of organizational leadership down to direct contributors.
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Search person, code, designation..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 h-8 text-xs rounded-lg"
          />
        </div>
      </div>

      {/* Tree Visualization Container */}
      <div className="p-6 rounded-2xl border bg-card/60 space-y-4 overflow-x-auto">
        {treeData.map((rootNode) => (
          <OrgTreeNode
            key={rootNode.id}
            node={rootNode}
            level={0}
            onSelectEmployee={onSelectEmployee}
            searchTerm={searchTerm}
          />
        ))}
      </div>
    </div>
  );
}
