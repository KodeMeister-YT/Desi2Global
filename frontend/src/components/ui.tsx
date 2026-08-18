// ============================================================================
// Shared UI primitives used across the app. Kept in one file for a small
// prototype - Card, Button, Badge, StatusPill, EmptyState, LoadingState,
// ErrorState, SectionHeading.
// ============================================================================

import React from "react";

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-white rounded-xl border border-slate-200 shadow-card ${className}`}
    >
      {children}
    </div>
  );
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-700 focus-visible:ring-brand-500",
  secondary: "bg-ink-900 text-white hover:bg-ink-800 focus-visible:ring-ink-700",
  ghost: "bg-transparent text-ink-900 hover:bg-slate-100 focus-visible:ring-slate-300",
  danger: "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500",
  outline:
    "bg-white text-ink-900 border border-slate-300 hover:bg-slate-50 focus-visible:ring-slate-300",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "text-sm px-3 py-1.5",
  md: "text-sm px-4 py-2.5",
  lg: "text-base px-5 py-3",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  disabled,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

type BadgeTone = "green" | "amber" | "red" | "slate" | "blue";

const badgeTones: Record<BadgeTone, string> = {
  green: "bg-brand-50 text-brand-700 border-brand-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  red: "bg-red-50 text-red-700 border-red-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
  blue: "bg-sky-50 text-sky-700 border-sky-200",
};

export function Badge({
  children,
  tone = "slate",
  className = "",
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${badgeTones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

// Single source of truth for status -> color mapping across order statuses,
// shipment statuses, customs statuses, readiness statuses and verification
// statuses. Keeping this in one map avoids different pages inventing their
// own ad hoc color logic for the same underlying concept.
const STATUS_TONE_MAP: Record<string, BadgeTone> = {
  // Order status
  placed: "blue",
  preparing_export: "amber",
  export_ready: "green",
  documents_generated: "green",
  dnk_created: "blue",
  in_transit: "blue",
  delivered: "green",
  // Shipment status
  submitted: "blue",
  parcel_accepted: "blue",
  customs_processing: "amber",
  international_transit: "blue",
  // Customs status
  cleared: "green",
  processing: "amber",
  // Readiness status
  not_ready: "red",
  in_progress: "amber",
  ready_for_dnk_submission: "green",
  // Verification status
  verified: "green",
  unverified: "red",
  pending: "amber",
};

export function statusTone(status: string): BadgeTone {
  return STATUS_TONE_MAP[status] ?? "slate";
}

export function StatusPill({ status }: { status: string }) {
  const normalized = status.replace(/_/g, " ");
  return (
    <Badge tone={statusTone(status)} className="capitalize">
      {normalized}
    </Badge>
  );
}

// ============================================================================
// VerificationChecklist
//
// Shared "done / pending" checklist row used everywhere the app shows a
// seller's trust/verification state (Seller Verification page, product
// detail's Seller Trust panel, standalone Seller Trust Profile page), so
// all three use one consistent visual language instead of three different
// ad hoc treatments.
// ============================================================================

export function VerificationRow({
  label,
  done,
  doneLabel = "Verified",
  pendingLabel = "Pending",
}: {
  label: string;
  done: boolean;
  doneLabel?: string;
  pendingLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
      <span className="text-sm font-medium text-ink-950">{label}</span>
      <Badge tone={done ? "green" : "slate"}>
        {done ? `\u2713 ${doneLabel}` : `\u25CB ${pendingLabel}`}
      </Badge>
    </div>
  );
}

export function SectionHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 mb-5">
      <div>
        <h2 className="text-lg font-semibold text-ink-950">{title}</h2>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-500">
      <div className="h-8 w-8 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin mb-3" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center mb-4">
        <span className="text-slate-400 text-xl">□</span>
      </div>
      <h3 className="text-base font-semibold text-ink-950">{title}</h3>
      {description && (
        <p className="text-sm text-slate-500 mt-1 max-w-sm">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="h-12 w-12 rounded-full bg-red-50 flex items-center justify-center mb-4">
        <span className="text-red-500 text-xl">!</span>
      </div>
      <h3 className="text-base font-semibold text-ink-950">Something went wrong</h3>
      <p className="text-sm text-slate-500 mt-1 max-w-sm">{message}</p>
      {onRetry && (
        <Button variant="outline" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function ProgressBar({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  const tone =
    clamped >= 100 ? "bg-brand-600" : clamped >= 70 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
      <div
        className={`h-full rounded-full transition-all ${tone}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function formatINR(amount: number): string {
  return `\u20b9${amount.toLocaleString("en-IN")}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
