'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { z } from 'zod';
import AccountIcon, { type AccountIconName } from './AccountIcon';
import { AccountEmptyState, AccountPageHeader, AccountStatusBadge } from './AccountUI';
import { useTouchDeskActivity } from './useTouchDeskActivity';

type Request = {
  id: string;
  type: string;
  title: string;
  description: string;
  status: string;
  division: string;
  reference_number: string;
  priority: string;
  created_at: string;
};

const RequestsResponseSchema = z.object({
  requests: z.array(z.object({
    id: z.string(),
    type: z.string(),
    title: z.string(),
    description: z.string(),
    status: z.string(),
    division: z.string(),
    reference_number: z.string(),
    priority: z.string(),
    created_at: z.string(),
  })),
});

const FILTERS = [
  { value: 'all', label: 'All activity' },
  { value: 'awaiting', label: 'Needs review' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'quoted', label: 'Quoted' },
  { value: 'closed', label: 'Closed' },
] as const;

function matchesFilter(status: string, filter: string) {
  if (filter === 'all') return true;
  if (filter === 'awaiting') return ['pending', 'new'].includes(status);
  if (filter === 'in_progress') return ['in_review', 'contacted'].includes(status);
  if (filter === 'quoted') return ['approved', 'quoted'].includes(status);
  return ['completed', 'closed', 'rejected'].includes(status);
}

function requestIcon(type: string): AccountIconName {
  if (type === 'invoice') return 'invoice';
  if (type === 'delivery_note') return 'delivery';
  if (type === 'rate_card') return 'ratecard';
  if (type === 'quote') return 'quote';
  return 'request';
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function RequestsList() {
  const searchParams = useSearchParams();
  const requestedDivision = searchParams?.get('division');
  const division = requestedDivision === 'branding' || requestedDivision === 'signage'
    ? requestedDivision
    : 'hub';
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['value']>('all');
  const [attempt, setAttempt] = useState(0);
  const {
    requests: touchDeskRequests,
    quotes: touchDeskQuotes,
    loading: touchDeskLoading,
    error: touchDeskError,
    retry: retryTouchDesk,
  } = useTouchDeskActivity();

  const loadRequests = useCallback(async (signal: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/client/requests', { signal, cache: 'no-store' });
      if (!response.ok) throw new Error('We could not load your requests.');
      const body: unknown = await response.json();
      const result = RequestsResponseSchema.safeParse(body);
      if (!result.success) throw new Error('The request service returned an invalid response.');
      setRequests(result.data.requests);
    } catch (loadError) {
      if (loadError instanceof DOMException && loadError.name === 'AbortError') return;
      setError(loadError instanceof Error ? loadError.message : 'We could not load your requests.');
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadRequests(controller.signal);
    return () => controller.abort();
  }, [attempt, loadRequests]);

  const localIds = new Set(requests.map((request) => request.id));
  const visibleTouchDeskRequests = touchDeskRequests.filter((request) => !localIds.has(request.id));
  const localFiltered = requests.filter((request) => matchesFilter(request.status, filter));
  const touchDeskFiltered = visibleTouchDeskRequests.filter((request) => matchesFilter(request.status, filter));
  const linkedQuoteIds = new Set(visibleTouchDeskRequests.map((request) => request.quoteId).filter(Boolean));
  const standaloneQuotes = touchDeskQuotes.filter((quote) => !linkedQuoteIds.has(quote.id));
  const hasActivity = localFiltered.length > 0
    || touchDeskFiltered.length > 0
    || (filter === 'all' && standaloneQuotes.length > 0);

  return (
    <div className="space-y-6">
      <AccountPageHeader
        title="Requests & quotations"
        description="Follow your request status and open quotations shared with your verified account email."
        action={(
          <Link
            href={`/client-dashboard/requests/new?type=quote&division=${division}`}
            className="btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold"
          >
            <AccountIcon name="plus" className="h-4 w-4" />
            New request
          </Link>
        )}
      />

      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter requests">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
            className={`min-h-10 shrink-0 rounded-full border px-4 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-focus)] ${
              filter === item.value
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="flex flex-col gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          <button type="button" onClick={() => setAttempt((current) => current + 1)} className="min-h-10 self-start text-sm font-semibold text-red-700 underline dark:text-red-300 sm:self-auto">
            Try again
          </button>
        </div>
      )}

      {touchDeskError && (
        <div role="status" className="flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[var(--text)]">{touchDeskError}</p>
          <button type="button" onClick={retryTouchDesk} className="min-h-10 self-start text-sm font-semibold text-[var(--accent-text)] underline sm:self-auto">
            Retry live updates
          </button>
        </div>
      )}

      {(loading || touchDeskLoading) && (
        <div className="space-y-3" aria-label="Loading requests and quotations" aria-live="polite">
          {[0, 1, 2].map((row) => (
            <div key={row} className="h-20 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />
          ))}
        </div>
      )}

      {!loading && !touchDeskLoading && hasActivity && (
        <div className="space-y-8">
          {localFiltered.length > 0 && (
            <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
              <div className="border-b border-[var(--border)] px-5 py-4">
                <h2 className="text-sm font-semibold text-[var(--text)]">Account requests</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Requests and conversations started from your account.</p>
              </div>
              <ul className="divide-y divide-[var(--border)]">
                {localFiltered.map((request) => (
                  <li key={request.id}>
                    <Link
                      href={`/client-dashboard/requests/${request.id}?division=${division}`}
                      className="flex min-h-20 items-center gap-4 px-4 py-4 transition-colors hover:bg-[var(--bg-soft)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-focus)] sm:px-5"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-soft)] text-[var(--accent-text)]">
                        <AccountIcon name={requestIcon(request.type)} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-[var(--text)]">{request.title}</span>
                        <span className="mt-1 block text-xs text-[var(--text-muted)]">
                          {request.reference_number} · {request.division} · {formatDate(request.created_at)}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <AccountStatusBadge status={request.status} />
                        <AccountIcon name="chevron" className="hidden h-4 w-4 text-[var(--text-muted)] sm:block" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {touchDeskFiltered.length > 0 && (
            <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
              <div className="border-b border-[var(--border)] px-5 py-4">
                <h2 className="text-sm font-semibold text-[var(--text)]">TouchDesk requests</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Live updates from requests sent through your account and Touchline website.</p>
              </div>
              <ul className="divide-y divide-[var(--border)]">
                {touchDeskFiltered.map((request) => {
                  const quote = touchDeskQuotes.find((item) => item.id === request.quoteId);
                  return (
                    <li key={request.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                      <div className="flex min-w-0 items-start gap-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-soft)] text-[var(--accent-text)]">
                          <AccountIcon name={requestIcon(request.requestType)} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[var(--text)]">{request.title}</p>
                          <p className="mt-1 text-xs text-[var(--text-muted)]">
                            {request.referenceNumber} · {request.division} · {formatDate(request.createdAt)}
                            {request.quantity ? ` · ${request.quantity}` : ''}
                          </p>
                          <p className="mt-1 text-xs capitalize text-[var(--text-muted)]">
                            {request.requestType.replaceAll('_', ' ')} request
                          </p>
                          <div className="mt-2"><AccountStatusBadge status={quote?.status ?? request.status} /></div>
                        </div>
                      </div>
                      {quote?.sharePath && (
                        <a
                          href={`https://desk.touchlineltd.co.ke${quote.sharePath}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold text-[var(--accent-text)] transition-colors hover:border-[var(--accent)]"
                        >
                          Open quotation
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {filter === 'all' && standaloneQuotes.length > 0 && (
            <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
              <div className="border-b border-[var(--border)] px-5 py-4">
                <h2 className="text-sm font-semibold text-[var(--text)]">Quotations</h2>
                <p className="mt-1 text-xs text-[var(--text-muted)]">Documents issued to this email address.</p>
              </div>
              <ul className="divide-y divide-[var(--border)]">
                {standaloneQuotes.map((quote) => (
                  <li key={quote.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <div className="flex min-w-0 items-start gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-soft)] text-[var(--accent-text)]">
                        <AccountIcon name="document" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--text)]">{quote.title || 'Quotation'}</p>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">{quote.number} · {quote.division}</p>
                        <div className="mt-2"><AccountStatusBadge status={quote.status} /></div>
                      </div>
                    </div>
                    {quote.sharePath && (
                      <a
                        href={`https://desk.touchlineltd.co.ke${quote.sharePath}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold text-[var(--accent-text)] transition-colors hover:border-[var(--accent)]"
                      >
                        Open quotation
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {!loading && !touchDeskLoading && !hasActivity && (
        <AccountEmptyState
          icon="request"
          title={filter === 'all' ? 'No requests yet' : 'No matching requests'}
          description={filter === 'all'
            ? 'When you request a quote or service with this account email, it will appear here.'
            : 'Try another filter or send the team a new request.'}
          action={filter === 'all' ? (
            <Link href={`/client-dashboard/requests/new?type=quote&division=${division}`} className="btn-primary inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold">
              Start a quote request
            </Link>
          ) : undefined}
        />
      )}
    </div>
  );
}
