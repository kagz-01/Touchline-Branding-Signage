'use client';

import Link from 'next/link';
import AccountIcon from './AccountIcon';
import { AccountEmptyState, AccountPageHeader, AccountStatusBadge } from './AccountUI';
import { useTouchDeskActivity } from './useTouchDeskActivity';

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ProjectsView() {
  const {
    jobs,
    deliveries,
    loading,
    error,
    retry,
  } = useTouchDeskActivity();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <AccountPageHeader
        title="Projects"
        description="Follow customer-safe progress updates and related delivery milestones from TouchDesk."
        action={(
          <Link href="/client-dashboard/documents" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border)] px-4 text-sm font-semibold text-[var(--accent-text)] transition-colors hover:border-[var(--accent)]">
            <AccountIcon name="document" className="h-4 w-4" />
            View documents
          </Link>
        )}
      />

      {error ? (
        <div role="status" className="flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[var(--text)]">{error}</p>
          <button type="button" onClick={retry} className="min-h-10 self-start text-sm font-semibold text-[var(--accent-text)] underline sm:self-auto">
            Retry live updates
          </button>
        </div>
      ) : null}

      {loading ? (
        <div className="space-y-3" aria-label="Loading project updates" aria-live="polite">
          {[0, 1, 2].map((row) => (
            <div key={row} className="h-32 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />
          ))}
        </div>
      ) : null}

      {!loading && !error && jobs.length > 0 ? (
        <section className="space-y-3" aria-label="Project progress">
          {jobs.map((job) => {
            const linkedDeliveries = deliveries.filter((delivery) => delivery.jobId === job.id);
            return (
              <article key={job.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                      {job.number} · {job.division}
                    </p>
                    <h2 className="mt-1 truncate text-base font-semibold text-[var(--text)]">{job.title}</h2>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      Updated {formatDate(job.updatedAt)}
                    </p>
                  </div>
                  <AccountStatusBadge status={job.status} />
                </div>

                {linkedDeliveries.length > 0 ? (
                  <div className="mt-5 border-t border-[var(--border)] pt-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">Delivery progress</h3>
                    <ul className="mt-3 space-y-2">
                      {linkedDeliveries.map((delivery) => (
                        <li key={delivery.id} className="flex flex-col gap-3 rounded-xl bg-[var(--bg-soft)] px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-sm font-medium text-[var(--text)]">{delivery.number}</p>
                            <p className="mt-1 text-xs text-[var(--text-muted)]">
                              {delivery.status}{delivery.docDate ? ` · ${formatDate(delivery.docDate)}` : ''}
                            </p>
                          </div>
                          {delivery.sharePath ? (
                            <a
                              href={`https://desk.touchlineltd.co.ke${delivery.sharePath}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-10 items-center justify-center self-start rounded-lg border border-[var(--border)] px-3 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:border-[var(--accent)] sm:self-auto"
                            >
                              Open delivery note
                            </a>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </article>
            );
          })}
        </section>
      ) : null}

      {!loading && !error && jobs.length === 0 ? (
        <AccountEmptyState
          icon="project"
          title="No active project updates yet"
          description="Once work is linked to your Touchline client record, its customer-safe progress and delivery milestones will appear here."
          action={(
            <Link href="/client-dashboard/requests" className="btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold">
              <AccountIcon name="request" className="h-4 w-4" />
              View requests
            </Link>
          )}
        />
      ) : null}
    </div>
  );
}
