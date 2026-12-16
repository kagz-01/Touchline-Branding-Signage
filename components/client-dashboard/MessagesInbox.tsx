'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { z } from 'zod';
import AccountIcon from './AccountIcon';
import { AccountEmptyState, AccountPageHeader, AccountStatusBadge } from './AccountUI';

const RequestsResponseSchema = z.object({
  requests: z.array(z.object({
    id: z.string(),
    title: z.string(),
    reference_number: z.string(),
    type: z.string(),
    status: z.string(),
  })),
});

type Request = z.infer<typeof RequestsResponseSchema>['requests'][number];

export default function MessagesInbox() {
  const searchParams = useSearchParams();
  const requestedDivision = searchParams?.get('division');
  const division = requestedDivision === 'branding' || requestedDivision === 'signage'
    ? requestedDivision
    : 'hub';
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const loadRequests = useCallback(async (signal: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/client/requests', { signal, cache: 'no-store' });
      if (!response.ok) throw new Error('We could not load your conversations.');
      const body: unknown = await response.json();
      const result = RequestsResponseSchema.safeParse(body);
      if (!result.success) throw new Error('The conversation service returned an invalid response.');
      setRequests(result.data.requests);
    } catch (loadError) {
      if (loadError instanceof DOMException && loadError.name === 'AbortError') return;
      setError(loadError instanceof Error ? loadError.message : 'We could not load your conversations.');
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadRequests(controller.signal);
    return () => controller.abort();
  }, [attempt, loadRequests]);

  return (
    <div className="space-y-6">
      <AccountPageHeader
        title="Messages"
        description="Open a request to read or reply to its conversation with the Touchline team."
      />

      {error && (
        <div role="alert" className="flex flex-col gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          <button type="button" onClick={() => setAttempt((current) => current + 1)} className="min-h-10 self-start text-sm font-semibold text-red-700 underline dark:text-red-300 sm:self-auto">
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3" aria-label="Loading conversations" aria-live="polite">
          {[0, 1, 2].map((row) => (
            <div key={row} className="h-20 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />
          ))}
        </div>
      ) : requests.length > 0 ? (
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <ul className="divide-y divide-[var(--border)]">
            {requests.map((request) => (
              <li key={request.id}>
                <Link
                  href={`/client-dashboard/requests/${request.id}?division=${division}`}
                  className="flex min-h-20 items-center gap-4 px-4 py-4 transition-colors hover:bg-[var(--bg-soft)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent-focus)] sm:px-5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-soft)] text-[var(--accent-text)]">
                    <AccountIcon name="message" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-[var(--text)]">{request.title}</span>
                    <span className="mt-1 block text-xs text-[var(--text-muted)]">{request.reference_number} · {request.type.replaceAll('_', ' ')}</span>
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
      ) : (
        <AccountEmptyState
          icon="message"
          title="No conversations yet"
          description="Messages are attached to a request so the project details and replies stay together."
          action={(
            <Link href={`/client-dashboard/requests/new?type=quote&division=${division}`} className="btn-primary inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold">
              Start a request
            </Link>
          )}
        />
      )}
    </div>
  );
}
