import type { ReactNode } from 'react';
import AccountIcon, { type AccountIconName } from './AccountIcon';

const statusStyles: Record<string, string> = {
  pending: 'border-amber-500/25 bg-amber-500/10 text-amber-800 dark:text-amber-300',
  new: 'border-amber-500/25 bg-amber-500/10 text-amber-800 dark:text-amber-300',
  in_review: 'border-blue-500/25 bg-blue-500/10 text-blue-800 dark:text-blue-300',
  contacted: 'border-blue-500/25 bg-blue-500/10 text-blue-800 dark:text-blue-300',
  sent: 'border-blue-500/25 bg-blue-500/10 text-blue-800 dark:text-blue-300',
  viewed: 'border-blue-500/25 bg-blue-500/10 text-blue-800 dark:text-blue-300',
  approved: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
  accepted: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
  paid: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
  completed: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
  rejected: 'border-red-500/25 bg-red-500/10 text-red-800 dark:text-red-300',
  overdue: 'border-red-500/25 bg-red-500/10 text-red-800 dark:text-red-300',
  urgent: 'border-red-500/25 bg-red-500/10 text-red-800 dark:text-red-300',
};

const statusLabels: Record<string, string> = {
  in_review: 'In review',
  delivery_note: 'Delivery note',
};

export function AccountPageHeader({
  title,
  description,
  action,
  eyebrow = 'Customer account',
}: {
  title: string;
  description: string;
  action?: ReactNode;
  eyebrow?: string;
}) {
  return (
    <header className="flex flex-col gap-5 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-text)]">{eyebrow}</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">{description}</p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}

export function AccountSectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 border-b border-[var(--border)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-sm font-semibold text-[var(--text)]">{title}</h2>
        {description ? <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function AccountEmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: AccountIconName;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-10 text-center sm:px-8">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--bg-soft)] text-[var(--accent-text)]">
        <AccountIcon name={icon} className="h-6 w-6" />
      </span>
      <h2 className="mt-4 text-sm font-semibold text-[var(--text)]">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[var(--text-muted)]">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function AccountStatusBadge({ status }: { status: string }) {
  const normalized = status.trim().toLowerCase();
  const label = statusLabels[normalized]
    ?? (normalized
      ? normalized.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
      : 'Updated');

  return (
    <span className={`inline-flex min-h-6 items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none ${statusStyles[normalized] ?? 'border-[var(--border)] bg-[var(--bg-soft)] text-[var(--text-muted)]'}`}>
      {label}
    </span>
  );
}
