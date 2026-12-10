'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { BrandId } from '@/lib/brand';

type RequestItem = {
  id: string;
  title: string;
  type: string;
  status: string;
  reference_number: string;
  division: string;
  created_at: string;
};

type DocumentItem = {
  id: string;
  title: string;
  type: string;
  status: string;
  reference_number: string;
  amount?: number;
};

const statusClass: Record<string, string> = {
  pending: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  in_review: 'bg-blue-500/10 text-blue-700 dark:text-blue-400',
  approved: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  completed: 'bg-slate-500/10 text-slate-600 dark:text-slate-300',
};

const divisionNames: Record<BrandId, string> = {
  hub: 'Touchline Hub',
  branding: 'Touchline Branding',
  signage: 'Touchline Signage',
};

export default function AccountHome({
  user,
  division,
  returnHref,
}: {
  user: { name: string | null; email: string; image: string | null };
  division: BrandId;
  returnHref: string;
}) {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadAccountActivity() {
      setLoading(true);
      setError(null);
      try {
        const [requestsResponse, documentsResponse] = await Promise.all([
          fetch('/api/client/requests', { signal: controller.signal, cache: 'no-store' }),
          fetch('/api/client/documents', { signal: controller.signal, cache: 'no-store' }),
        ]);
        if (!requestsResponse.ok || !documentsResponse.ok) {
          throw new Error('We could not load your account activity. Please try again.');
        }

        const [requestData, documentData] = await Promise.all([
          requestsResponse.json(),
          documentsResponse.json(),
        ]);
        setRequests(requestData.requests ?? []);
        setDocuments(documentData.documents ?? []);
      } catch (loadError) {
        if (loadError instanceof DOMException && loadError.name === 'AbortError') return;
        setError(loadError instanceof Error ? loadError.message : 'We could not load your account activity.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadAccountActivity();
    return () => controller.abort();
  }, []);

  const quoteHref = `/client-dashboard/requests/new?type=quote&division=${division}`;
  const firstName = user.name?.trim().split(/\s+/)[0] || 'there';

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[var(--accent-text)]">Customer account</p>
          <h1 className="mt-2 text-3xl font-bold text-[var(--text)]">Hello, {firstName}</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Your quotations, requests and project documents in one place.
          </p>
        </div>
        <Link href={quoteHref} className="btn-primary inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold">
          Request a quote
        </Link>
      </div>

      <section className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center">
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt="" className="h-14 w-14 rounded-full border-2 border-[var(--accent)]" />
        ) : (
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent)] text-lg font-bold text-[var(--accent-ink)]">
            {(user.name || user.email)[0].toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base font-semibold text-[var(--text)]">{user.name || 'Touchline customer'}</h2>
          <p className="truncate text-sm text-[var(--text-muted)]">{user.email}</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Signed in to {divisionNames[division]}</p>
        </div>
        <Link href={returnHref} className="text-sm font-semibold text-[var(--accent-text)] hover:underline">
          Back to {division === 'hub' ? 'Hub' : divisionNames[division].replace('Touchline ', '')} →
        </Link>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AccountLink href="/client-dashboard/requests" title="Quotes & requests" detail="Check replies and request progress" />
        <AccountLink href="/client-dashboard/documents" title="Documents" detail="View quotations, invoices and delivery notes" />
        <AccountLink href="/client-dashboard/projects" title="Projects" detail="Follow active work and updates" />
        <AccountLink href={`/account/profile?division=${division}`} title="Profile settings" detail="Update your contact and business details" />
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-4">
          <div>
            <h2 className="font-semibold text-[var(--text)]">Recent activity</h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">Your latest quote and service requests</p>
          </div>
          <Link href="/client-dashboard/requests" className="text-xs font-semibold text-[var(--accent-text)] hover:underline">View all</Link>
        </div>

        {loading ? (
          <div className="space-y-3 p-5" aria-label="Loading account activity">
            <div className="h-14 animate-pulse rounded-xl bg-[var(--bg-soft)]" />
            <div className="h-14 animate-pulse rounded-xl bg-[var(--bg-soft)]" />
          </div>
        ) : requests.length > 0 ? (
          <ul className="divide-y divide-[var(--border)]">
            {requests.slice(0, 4).map((request) => (
              <li key={request.id}>
                <Link href={`/client-dashboard/requests/${request.id}`} className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-[var(--bg-soft)]">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-[var(--text)]">{request.title}</span>
                    <span className="mt-1 block text-xs text-[var(--text-muted)]">
                      {request.reference_number} · {request.division} · {new Date(request.created_at).toLocaleDateString('en-KE')}
                    </span>
                  </span>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${statusClass[request.status] ?? 'bg-[var(--bg-soft)] text-[var(--text-muted)]'}`}>
                    {request.status.replaceAll('_', ' ')}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="px-5 py-8 text-center">
            <p className="text-sm font-medium text-[var(--text)]">No requests yet</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">When you request a quote or service, it will appear here.</p>
            <Link href={quoteHref} className="mt-4 inline-flex text-sm font-semibold text-[var(--accent-text)] hover:underline">
              Start a quote request →
            </Link>
          </div>
        )}
      </section>

      {documents.length > 0 && (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
            <div>
              <h2 className="font-semibold text-[var(--text)]">Latest documents</h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">Quotes, invoices and delivery notes</p>
            </div>
            <Link href="/client-dashboard/documents" className="text-xs font-semibold text-[var(--accent-text)] hover:underline">View all</Link>
          </div>
          <ul className="divide-y divide-[var(--border)]">
            {documents.slice(0, 3).map((document) => (
              <li key={document.id} className="flex items-center justify-between gap-3 px-5 py-4">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-[var(--text)]">{document.title}</span>
                  <span className="mt-1 block text-xs text-[var(--text-muted)]">{document.reference_number} · {document.type.replaceAll('_', ' ')}</span>
                </span>
                <span className="shrink-0 text-xs font-medium text-[var(--text-muted)]">
                  {document.amount ? `KES ${document.amount.toLocaleString()}` : document.status}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function AccountLink({ href, title, detail }: { href: string; title: string; detail: string }) {
  return (
    <Link href={href} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--accent)]">
      <span className="block text-sm font-semibold text-[var(--text)]">{title}</span>
      <span className="mt-1 block text-xs leading-relaxed text-[var(--text-muted)]">{detail}</span>
    </Link>
  );
}
