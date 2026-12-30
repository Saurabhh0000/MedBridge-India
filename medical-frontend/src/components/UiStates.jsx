import React from 'react';
import { Loader2, Inbox } from 'lucide-react';

export function ClinicalLoader({ label = 'Loading clinical data...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 py-10 px-4 text-center"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--bg-surface-alt)] text-[var(--brand-primary)]">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
      <p className="text-sm font-medium text-[var(--ink-secondary)]">{label}</p>
    </div>
  );
}

export function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'Try adjusting your search or filter criteria.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white border border-[var(--border-subtle)] text-[var(--brand-primary)] shadow-sm">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-[var(--ink-primary)]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[var(--ink-muted)]">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex items-center rounded-lg border border-[var(--border-strong)] bg-white px-4 py-2 text-sm font-semibold text-[var(--brand-primary)] hover:bg-[var(--bg-surface-alt)] btn-transition"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
