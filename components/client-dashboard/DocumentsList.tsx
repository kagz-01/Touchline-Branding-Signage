'use client';

import { useCallback, useEffect, useState } from 'react';
import { z } from 'zod';
import AccountIcon, { type AccountIconName } from './AccountIcon';
import { AccountEmptyState, AccountPageHeader, AccountStatusBadge } from './AccountUI';
import { useTouchDeskActivity } from './useTouchDeskActivity';

const DocumentsResponseSchema = z.object({
  documents: z.array(z.object({
    id: z.string(),
    type: z.string(),
    title: z.string(),
    status: z.string(),
    amount: z.number().nullable().optional(),
    issued_at: z.string(),
    reference_number: z.string(),
    file_url: z.string().url().nullable().optional(),
    due_date: z.string().nullable().optional(),
  })),
});

type Doc = z.infer<typeof DocumentsResponseSchema>['documents'][number];

const FILTERS = [
  { value: 'all', label: 'All documents' },
  { value: 'invoice', label: 'Invoices' },
  { value: 'quotation', label: 'Quotations' },
  { value: 'rate_card', label: 'Rate cards' },
  { value: 'delivery_note', label: 'Delivery notes' },
  { value: 'receipt', label: 'Receipts' },
  { value: 'statement', label: 'Statements' },
  { value: 'job_card', label: 'Job cards' },
] as const;

function documentIcon(type: string): AccountIconName {
  if (type === 'invoice') return 'invoice';
  if (type === 'delivery_note') return 'delivery';
  if (type === 'quotation') return 'quote';
  if (type === 'rate_card') return 'ratecard';
  if (type === 'job_card') return 'project';
  return 'document';
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function DocumentsList() {
  const [documents, setDocuments] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['value']>('all');
  const [attempt, setAttempt] = useState(0);
  const {
    quotes: touchDeskQuotes,
    invoices: touchDeskInvoices,
    deliveries: touchDeskDeliveries,
    sharedDocuments: touchDeskSharedDocuments,
    loading: touchDeskLoading,
    error: touchDeskError,
    retry: retryTouchDesk,
  } = useTouchDeskActivity();

  const loadDocuments = useCallback(async (signal: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/client/documents', { signal, cache: 'no-store' });
      if (!response.ok) throw new Error('We could not load your documents.');
      const body: unknown = await response.json();
      const result = DocumentsResponseSchema.safeParse(body);
      if (!result.success) throw new Error('The document service returned an invalid response.');
      setDocuments(result.data.documents);
    } catch (loadError) {
      if (loadError instanceof DOMException && loadError.name === 'AbortError') return;
      setError(loadError instanceof Error ? loadError.message : 'We could not load your documents.');
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadDocuments(controller.signal);
    return () => controller.abort();
  }, [attempt, loadDocuments]);

  const filteredDocuments = filter === 'all'
    ? documents
    : documents.filter((document) => document.type === filter);
  const listedNumbers = new Set(documents.map((document) => document.reference_number.toLowerCase()));
  const liveQuotes = touchDeskQuotes.filter((quote) => (
    (filter === 'all' || filter === 'quotation')
    && !listedNumbers.has(quote.number.toLowerCase())
  ));
  const liveInvoices = touchDeskInvoices.filter((invoice) => (
    (filter === 'all' || filter === 'invoice')
    && !listedNumbers.has(invoice.number.toLowerCase())
  ));
  const liveDeliveries = touchDeskDeliveries.filter((delivery) => (
    (filter === 'all' || filter === 'delivery_note')
    && !listedNumbers.has(delivery.number.toLowerCase())
  ));
  const liveSharedDocuments = touchDeskSharedDocuments.filter((document) => {
    const type = document.kind === 'ratecard'
      ? 'rate_card'
      : document.kind === 'jobcard'
        ? 'job_card'
        : document.kind;
    return (filter === 'all' || filter === type)
      && !listedNumbers.has(document.number.toLowerCase());
  });
  const hasDocuments = filteredDocuments.length > 0
    || liveQuotes.length > 0
    || liveInvoices.length > 0
    || liveDeliveries.length > 0
    || liveSharedDocuments.length > 0;

  return (
    <div className="space-y-6">
      <AccountPageHeader
        title="Documents"
        description="Find quotations, rate cards, invoices, receipts, delivery notes and other documents shared with your account."
      />

      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter documents">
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
        <div className="space-y-3" aria-label="Loading documents" aria-live="polite">
          {[0, 1, 2].map((row) => (
            <div key={row} className="h-20 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />
          ))}
        </div>
      )}

      {!loading && !touchDeskLoading && hasDocuments && (
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <ul className="divide-y divide-[var(--border)]">
            {filteredDocuments.map((document) => (
              <li key={document.id} className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-soft)] text-[var(--accent-text)]">
                  <AccountIcon name={documentIcon(document.type)} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--text)]">{document.title}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {document.reference_number} · {formatDate(document.issued_at)}
                    {document.due_date ? ` · Due ${formatDate(document.due_date)}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                  <AccountStatusBadge status={document.status} />
                  <span className="min-w-24 text-right text-sm font-semibold tabular-nums text-[var(--text)]">
                    {document.amount != null ? `KES ${document.amount.toLocaleString('en-KE')}` : '—'}
                  </span>
                  {document.file_url ? (
                    <a
                      href={document.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border)] px-3 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:border-[var(--accent)]"
                    >
                      <AccountIcon name="download" className="h-4 w-4" />
                      Open
                    </a>
                  ) : null}
                </div>
              </li>
            ))}

            {liveQuotes.map((quote) => (
              <li key={quote.id} className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-soft)] text-[var(--accent-text)]">
                  <AccountIcon name="quote" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--text)]">{quote.title || 'Quotation'}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{quote.number} · {quote.division} · TouchDesk</p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <AccountStatusBadge status={quote.status} />
                  {quote.sharePath ? (
                    <a
                      href={`https://desk.touchlineltd.co.ke${quote.sharePath}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:border-[var(--accent)]"
                    >
                      Open quotation
                    </a>
                  ) : (
                    <span className="text-xs text-[var(--text-muted)]">No active link</span>
                  )}
                </div>
              </li>
            ))}

            {liveInvoices.map((invoice) => (
              <li key={`touchdesk-invoice-${invoice.id}`} className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-soft)] text-[var(--accent-text)]">
                  <AccountIcon name="invoice" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--text)]">{invoice.title || 'Invoice'}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {invoice.number} · {invoice.division} · TouchDesk
                    {invoice.dueDate ? ` · Due ${formatDate(invoice.dueDate)}` : ''}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Balance KES {Math.max(0, Math.round(invoice.balanceCents / 100)).toLocaleString('en-KE')}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <AccountStatusBadge status={invoice.status} />
                  <span className="min-w-24 text-right text-sm font-semibold tabular-nums text-[var(--text)]">
                    KES {Math.round(invoice.totalCents / 100).toLocaleString('en-KE')}
                  </span>
                  {invoice.sharePath ? (
                    <a
                      href={`https://desk.touchlineltd.co.ke${invoice.sharePath}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:border-[var(--accent)]"
                    >
                      Open invoice
                    </a>
                  ) : (
                    <span className="text-xs text-[var(--text-muted)]">No active link</span>
                  )}
                </div>
              </li>
            ))}

            {liveDeliveries.map((delivery) => (
              <li key={`touchdesk-delivery-${delivery.id}`} className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-soft)] text-[var(--accent-text)]">
                  <AccountIcon name="delivery" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--text)]">Delivery note</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {delivery.number} · TouchDesk{delivery.docDate ? ` · ${formatDate(delivery.docDate)}` : ''}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <AccountStatusBadge status={delivery.status} />
                  {delivery.sharePath ? (
                    <a
                      href={`https://desk.touchlineltd.co.ke${delivery.sharePath}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:border-[var(--accent)]"
                    >
                      Open delivery note
                    </a>
                  ) : (
                    <span className="text-xs text-[var(--text-muted)]">No active link</span>
                  )}
                </div>
              </li>
            ))}

            {liveSharedDocuments.map((document) => (
              <li key={`touchdesk-${document.kind}-${document.id}`} className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-soft)] text-[var(--accent-text)]">
                  <AccountIcon name={documentIcon(
                    document.kind === 'ratecard'
                      ? 'rate_card'
                      : document.kind === 'jobcard'
                        ? 'job_card'
                        : document.kind,
                  )} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--text)]">{document.title}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {document.number} · {document.division} · TouchDesk
                    {document.date ? ` · ${document.kind === 'ratecard' ? 'Valid until' : 'Issued'} ${formatDate(document.date)}` : ''}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <AccountStatusBadge status={document.status} />
                  <a
                    href={`https://desk.touchlineltd.co.ke${document.sharePath}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-xs font-semibold text-[var(--accent-text)] transition-colors hover:border-[var(--accent)]"
                  >
                    Open document
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!loading && !touchDeskLoading && !hasDocuments && (
        <AccountEmptyState
          icon="document"
          title={filter === 'all' ? 'No documents yet' : `No ${FILTERS.find((item) => item.value === filter)?.label.toLowerCase()} yet`}
          description="Documents shared by Touchline will appear here. Guest document links continue to work without signing in."
        />
      )}
    </div>
  );
}
