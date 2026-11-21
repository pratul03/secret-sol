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

  PENDING: "amber",
  PARTIALLY_PAID: "amber",
  ON_HOLD: "amber",

  IN_PROGRESS: "blue",
  QUALIFIED: "blue",

  SHIPPED: "indigo",
  IN_TRANSIT: "indigo",

  NEW: "sky",

  REJECTED: "rose",
  CANCELLED: "rose",
  OVERDUE: "rose",
  TERMINATED: "rose",
  LOST: "rose",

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

  const displayText =
    label ||
    normalized.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border shadow-2xs whitespace-nowrap select-none",
        `status-badge-${theme}`,
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          className="w-1.5 h-1.5 rounded-full shrink-0 status-badge-dot"
        />
      )}
      {displayText}
    </span>
  );
}
