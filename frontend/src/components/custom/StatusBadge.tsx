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

const STATUS_CONFIG: Record<
  string,
  { bg: string; text: string; border: string; dotColor: string }
> = {
  ACTIVE: {
    bg: "bg-emerald-50 dark:bg-emerald-950/50",
    text: "text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-200 dark:border-emerald-800/60",
    dotColor: "bg-emerald-500 dark:bg-emerald-400",
  },
  PRESENT: {
    bg: "bg-emerald-50 dark:bg-emerald-950/50",
    text: "text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-200 dark:border-emerald-800/60",
    dotColor: "bg-emerald-500 dark:bg-emerald-400",
  },
  PAID: {
    bg: "bg-emerald-50 dark:bg-emerald-950/50",
    text: "text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-200 dark:border-emerald-800/60",
    dotColor: "bg-emerald-500 dark:bg-emerald-400",
  },
  APPROVED: {
    bg: "bg-emerald-50 dark:bg-emerald-950/50",
    text: "text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-200 dark:border-emerald-800/60",
    dotColor: "bg-emerald-500 dark:bg-emerald-400",
  },
  COMPLETED: {
    bg: "bg-emerald-50 dark:bg-emerald-950/50",
    text: "text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-200 dark:border-emerald-800/60",
    dotColor: "bg-emerald-500 dark:bg-emerald-400",
  },
  DELIVERED: {
    bg: "bg-emerald-50 dark:bg-emerald-950/50",
    text: "text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-200 dark:border-emerald-800/60",
    dotColor: "bg-emerald-500 dark:bg-emerald-400",
  },
  CONFIRMED: {
    bg: "bg-emerald-50 dark:bg-emerald-950/50",
    text: "text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-200 dark:border-emerald-800/60",
    dotColor: "bg-emerald-500 dark:bg-emerald-400",
  },
  POSTED: {
    bg: "bg-emerald-50 dark:bg-emerald-950/50",
    text: "text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-200 dark:border-emerald-800/60",
    dotColor: "bg-emerald-500 dark:bg-emerald-400",
  },
  WON: {
    bg: "bg-emerald-50 dark:bg-emerald-950/50",
    text: "text-emerald-700 dark:text-emerald-300",
    border: "border-emerald-200 dark:border-emerald-800/60",
    dotColor: "bg-emerald-500 dark:bg-emerald-400",
  },
  PENDING: {
    bg: "bg-amber-50 dark:bg-amber-950/50",
    text: "text-amber-800 dark:text-amber-300",
    border: "border-amber-200 dark:border-amber-800/60",
    dotColor: "bg-amber-500 dark:bg-amber-400",
  },
  PARTIALLY_PAID: {
    bg: "bg-amber-50 dark:bg-amber-950/50",
    text: "text-amber-800 dark:text-amber-300",
    border: "border-amber-200 dark:border-amber-800/60",
    dotColor: "bg-amber-500 dark:bg-amber-400",
  },
  ON_HOLD: {
    bg: "bg-amber-50 dark:bg-amber-950/50",
    text: "text-amber-800 dark:text-amber-300",
    border: "border-amber-200 dark:border-amber-800/60",
    dotColor: "bg-amber-500 dark:bg-amber-400",
  },
  IN_PROGRESS: {
    bg: "bg-blue-50 dark:bg-blue-950/50",
    text: "text-blue-700 dark:text-blue-300",
    border: "border-blue-200 dark:border-blue-800/60",
    dotColor: "bg-blue-500 dark:bg-blue-400",
  },
  QUALIFIED: {
    bg: "bg-blue-50 dark:bg-blue-950/50",
    text: "text-blue-700 dark:text-blue-300",
    border: "border-blue-200 dark:border-blue-800/60",
    dotColor: "bg-blue-500 dark:bg-blue-400",
  },
  SHIPPED: {
    bg: "bg-indigo-50 dark:bg-indigo-950/50",
    text: "text-indigo-700 dark:text-indigo-300",
    border: "border-indigo-200 dark:border-indigo-800/60",
    dotColor: "bg-indigo-500 dark:bg-indigo-400",
  },
  IN_TRANSIT: {
    bg: "bg-indigo-50 dark:bg-indigo-950/50",
    text: "text-indigo-700 dark:text-indigo-300",
    border: "border-indigo-200 dark:border-indigo-800/60",
    dotColor: "bg-indigo-500 dark:bg-indigo-400",
  },
  DRAFT: {
    bg: "bg-slate-100 dark:bg-slate-800",
    text: "text-slate-700 dark:text-slate-300",
    border: "border-slate-200 dark:border-slate-700",
    dotColor: "bg-slate-400 dark:bg-slate-500",
  },
  NEW: {
    bg: "bg-sky-50 dark:bg-sky-950/50",
    text: "text-sky-700 dark:text-sky-300",
    border: "border-sky-200 dark:border-sky-800/60",
    dotColor: "bg-sky-500 dark:bg-sky-400",
  },
  INACTIVE: {
    bg: "bg-slate-100 dark:bg-slate-800",
    text: "text-slate-600 dark:text-slate-400",
    border: "border-slate-200 dark:border-slate-700",
    dotColor: "bg-slate-400 dark:bg-slate-500",
  },
  REJECTED: {
    bg: "bg-rose-50 dark:bg-rose-950/50",
    text: "text-rose-700 dark:text-rose-300",
    border: "border-rose-200 dark:border-rose-800/60",
    dotColor: "bg-rose-500 dark:bg-rose-400",
  },
  CANCELLED: {
    bg: "bg-rose-50 dark:bg-rose-950/50",
    text: "text-rose-700 dark:text-rose-300",
    border: "border-rose-200 dark:border-rose-800/60",
    dotColor: "bg-rose-500 dark:bg-rose-400",
  },
  OVERDUE: {
    bg: "bg-rose-50 dark:bg-rose-950/50",
    text: "text-rose-700 dark:text-rose-300",
    border: "border-rose-200 dark:border-rose-800/60",
    dotColor: "bg-rose-500 dark:bg-rose-400",
  },
  TERMINATED: {
    bg: "bg-rose-50 dark:bg-rose-950/50",
    text: "text-rose-700 dark:text-rose-300",
    border: "border-rose-200 dark:border-rose-800/60",
    dotColor: "bg-rose-500 dark:bg-rose-400",
  },
};

export function StatusBadge({
  status,
  label,
  dot = true,
  className,
  ...props
}: StatusBadgeProps) {
  const normalized = (status || "").toUpperCase();
  const config = STATUS_CONFIG[normalized] || {
    bg: "bg-slate-100 dark:bg-slate-800",
    text: "text-slate-700 dark:text-slate-300",
    border: "border-slate-200 dark:border-slate-700",
    dotColor: "bg-slate-400 dark:bg-slate-500",
  };

  const displayText =
    label ||
    normalized.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border shadow-2xs whitespace-nowrap",
        config.bg,
        config.text,
        config.border,
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn("w-1.5 h-1.5 rounded-full shrink-0", config.dotColor)}
        />
      )}
      {displayText}
    </span>
  );
}
