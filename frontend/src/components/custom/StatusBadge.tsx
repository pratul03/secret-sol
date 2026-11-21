import * as React from "react";
import { cn } from "@/lib/utils";

export type StatusType =
  | "DRAFT"
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "ACTIVE"
  | "INACTIVE"
  | "COMPLETED"
  | "CANCELLED"
  | "PAID"
  | "PARTIALLY_PAID"
  | "OVERDUE"
  | "IN_PROGRESS"
  | "ON_HOLD"
  | "SHIPPED"
  | "DELIVERED"
  | "PRESENT"
  | "CONFIRMED"
  | "POSTED"
  | "NEW"
  | "WON"
  | "LOST"
  | "TERMINATED"
  | string;

interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: StatusType;
  label?: string;
  dot?: boolean;
}

type BadgeTheme = "emerald" | "amber" | "blue" | "indigo" | "sky" | "rose" | "slate";

const THEME_STYLES: Record<BadgeTheme, { badge: string; dot: string }> = {
  emerald: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200/90 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800/60",
    dot: "bg-emerald-500 dark:bg-emerald-400",
  },
  amber: {
    badge: "bg-amber-50 text-amber-700 border-amber-200/90 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800/60",
    dot: "bg-amber-500 dark:bg-amber-400",
  },
  blue: {
    badge: "bg-blue-50 text-blue-700 border-blue-200/90 dark:bg-blue-950/60 dark:text-blue-400 dark:border-blue-800/60",
    dot: "bg-blue-500 dark:bg-blue-400",
  },
  indigo: {
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200/90 dark:bg-indigo-950/60 dark:text-indigo-400 dark:border-indigo-800/60",
    dot: "bg-indigo-500 dark:bg-indigo-400",
  },
  sky: {
    badge: "bg-sky-50 text-sky-700 border-sky-200/90 dark:bg-sky-950/60 dark:text-sky-400 dark:border-sky-800/60",
    dot: "bg-sky-500 dark:bg-sky-400",
  },
  rose: {
    badge: "bg-rose-50 text-rose-700 border-rose-200/90 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-800/60",
    dot: "bg-rose-500 dark:bg-rose-400",
  },
  slate: {
    badge: "bg-slate-100 text-slate-700 border-slate-200/90 dark:bg-slate-800/70 dark:text-slate-300 dark:border-slate-700/70",
    dot: "bg-slate-500 dark:bg-slate-400",
  },
};

const STATUS_THEME_MAP: Record<string, BadgeTheme> = {
  ACTIVE: "emerald",
  PRESENT: "emerald",
  PAID: "emerald",
  APPROVED: "emerald",
  COMPLETED: "emerald",
  DELIVERED: "emerald",
  CONFIRMED: "emerald",
  POSTED: "emerald",
  WON: "emerald",
  DISBURSED: "emerald",
  CONVERTED: "emerald",
  RECEIVED: "emerald",

  PENDING: "amber",
  PARTIALLY_PAID: "amber",
  ON_HOLD: "amber",
  ON_LEAVE: "amber",
  HALF_DAY: "amber",
  LATE: "amber",
  CALCULATED: "amber",
  SUBMITTED: "amber",
  PLANNING: "amber",
  EXPIRED: "amber",

  IN_PROGRESS: "blue",
  QUALIFIED: "blue",
  CONTACTED: "blue",
  IN_PRODUCTION: "blue",
  SENT: "blue",

  SHIPPED: "indigo",
  IN_TRANSIT: "indigo",
  DISPATCHED: "indigo",

  NEW: "sky",

  REJECTED: "rose",
  CANCELLED: "rose",
  OVERDUE: "rose",
  TERMINATED: "rose",
  LOST: "rose",
  ABSENT: "rose",
  FAILED: "rose",
  VOID: "rose",

  DRAFT: "slate",
  INACTIVE: "slate",
};

export function StatusBadge({
  status,
  label,
  dot = true,
  className,
  ...props
}: StatusBadgeProps) {
  const normalized = (status || "").toUpperCase();
  const theme: BadgeTheme = STATUS_THEME_MAP[normalized] || "slate";
  const styles = THEME_STYLES[theme];

  const displayText =
    label ||
    normalized.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border shadow-2xs whitespace-nowrap select-none",
        styles.badge,
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn("w-1.5 h-1.5 rounded-full shrink-0", styles.dot)}
        />
      )}
      {displayText}
    </span>
  );
}
