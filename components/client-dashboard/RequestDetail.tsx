'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { z } from 'zod';
import AccountIcon from './AccountIcon';
import { AccountEmptyState, AccountPageHeader, AccountStatusBadge } from './AccountUI';

const RequestSchema = z.object({
  id: z.string(),
  type: z.string(),
  title: z.string(),
  description: z.string(),
  status: z.string(),
  reference_number: z.string(),
  priority: z.string(),
  division: z.string(),
  created_at: z.string(),
});

const MessageSchema = z.object({
  id: z.string(),
  sender_name: z.string(),
  sender_role: z.enum(['client', 'admin']),
  content: z.string(),
  created_at: z.string(),
});

const RequestResponseSchema = z.object({
  request: RequestSchema.nullable(),
  messages: z.array(MessageSchema),
});

type Request = z.infer<typeof RequestSchema>;
type Message = z.infer<typeof MessageSchema>;

export default function RequestDetail({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const requestedDivision = searchParams?.get('division');
  const division = requestedDivision === 'branding' || requestedDivision === 'signage'
    ? requestedDivision
    : 'hub';
  const [request, setRequest] = useState<Request | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sendStatus, setSendStatus] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch(`/api/client/requests/${id}`, { signal, cache: 'no-store' });
      if (!response.ok) {
        throw new Error(response.status === 404 ? 'This request could not be found.' : 'We could not load this request.');
      }
      const body: unknown = await response.json();
      const result = RequestResponseSchema.safeParse(body);
      if (!result.success) throw new Error('The request service returned an invalid response.');
      setRequest(result.data.request);
      setMessages(result.data.messages);
      setLoadError(null);
    } catch (error) {
      if (signal?.aborted || (error instanceof DOMException && error.name === 'AbortError')) return;
      setLoadError(error instanceof Error ? error.message : 'We could not load this request.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    const timer = setInterval(() => void load(controller.signal), 15000);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [attempt, load]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const messageToSend = msg.trim();
    if (!messageToSend || sending) return;

    setSending(true);
    setSendError(null);
    setSendStatus(null);

    try {
      const response = await fetch(`/api/client/requests/${id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: messageToSend }),
      });

      if (!response.ok) throw new Error('The message request failed.');

      setMsg((current) => current.trim() === messageToSend ? '' : current);
      setSendStatus('Message sent.');
      void load();
    } catch {
      setSendError('Your message was not sent. Check your connection and try again; your draft is still here.');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4" aria-label="Loading request" aria-live="polite">
        {[0, 1, 2].map((row) => <div key={row} className="h-20 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface)]" />)}
      </div>
    );
  }

  if (!request) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        {loadError && (
          <div role="alert" className="flex flex-col gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-red-700 dark:text-red-300">{loadError}</p>
            <button type="button" onClick={() => setAttempt((current) => current + 1)} className="min-h-10 self-start text-sm font-semibold text-red-700 underline dark:text-red-300 sm:self-auto">
              Try again
            </button>
          </div>
        )}
        <AccountEmptyState
          icon="request"
          title="Request unavailable"
          description="This request may have been removed or is temporarily unavailable."
          action={(
            <Link href={`/client-dashboard/requests?division=${division}`} className="btn-primary inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold">
              Back to requests
            </Link>
          )}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
        <Link href={`/account?division=${division}`} className="min-h-8 inline-flex items-center hover:text-[var(--accent-text)]">My account</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/client-dashboard/requests?division=${division}`} className="min-h-8 inline-flex items-center hover:text-[var(--accent-text)]">Requests</Link>
        <span aria-hidden="true">/</span>
        <span className="text-[var(--text)]">{request.reference_number}</span>
      </nav>

      <AccountPageHeader
        title={request.title}
        description={`Request ${request.reference_number}`}
        action={<AccountStatusBadge status={request.status} />}
      />

      {loadError && (
        <div role="alert" className="flex flex-col gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-700 dark:text-red-300">{loadError}</p>
          <button type="button" onClick={() => setAttempt((current) => current + 1)} className="min-h-10 self-start text-sm font-semibold text-red-700 underline dark:text-red-300 sm:self-auto">
            Try again
          </button>
        </div>
      )}

      <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5" aria-labelledby="request-details-heading">
        <h2 id="request-details-heading" className="text-sm font-semibold text-[var(--text)]">Request details</h2>
        <p className="whitespace-pre-wrap text-sm leading-6 text-[var(--text)]">{request.description}</p>
        <dl className="grid grid-cols-2 gap-4 border-t border-[var(--border)] pt-4 sm:grid-cols-4">
          {[
            ['Type', request.type.replaceAll('_', ' ')],
            ['Division', request.division],
            ['Priority', request.priority],
            ['Submitted', new Date(request.created_at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">{label}</dt>
              <dd className="mt-1 text-sm capitalize text-[var(--text)]">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]" aria-labelledby="conversation-heading">
        <div className="border-b border-[var(--border)] bg-[var(--bg-soft)] px-4 py-3 sm:px-5">
          <h2 id="conversation-heading" className="text-sm font-semibold text-[var(--text)]">Conversation</h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Messages are visible to you and the Touchline team.</p>
        </div>

        <div className="max-h-96 space-y-4 overflow-y-auto bg-[var(--bg)] p-4" aria-live="polite">
          {messages.length === 0 && (
            <div className="py-8 text-center">
              <AccountIcon name="message" className="mx-auto h-7 w-7 text-[var(--text-muted)]" />
              <p className="mt-2 text-sm text-[var(--text-muted)]">No messages yet. Start the conversation below.</p>
            </div>
          )}
          {messages.map((message) => {
            const isClient = message.sender_role === 'client';
            return (
              <div key={message.id} className={`flex ${isClient ? 'justify-end' : 'justify-start'}`}>
                <article className={`max-w-[88%] rounded-2xl px-4 py-3 sm:max-w-[80%] ${
                  isClient
                    ? 'rounded-br-sm bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'rounded-bl-sm border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]'
                }`}>
                  {!isClient && (
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wider opacity-70">{message.sender_name} · Touchline</p>
                  )}
                  <p className="whitespace-pre-wrap text-sm leading-6">{message.content}</p>
                  <time dateTime={message.created_at} className={`mt-1.5 block text-[10px] ${isClient ? 'text-right text-[var(--accent-ink)]/70' : 'text-[var(--text-muted)]'}`}>
                    {new Date(message.created_at).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}
                  </time>
                </article>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={send} className="flex gap-2 border-t border-[var(--border)] bg-[var(--bg-soft)] p-3 sm:p-4">
          <label htmlFor="request-message" className="sr-only">Message to Touchline</label>
          <input
            id="request-message"
            name="message"
            value={msg}
            onChange={(event) => {
              setMsg(event.target.value);
              setSendError(null);
              setSendStatus(null);
            }}
            disabled={sending}
            autoComplete="off"
            placeholder="Type your message"
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)] disabled:cursor-wait disabled:opacity-70"
          />
          <button
            type="submit"
            aria-label={sending ? 'Sending message' : 'Send message'}
            disabled={sending || !msg.trim()}
            className="btn-primary inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 sm:px-4"
          >
            <AccountIcon name="send" className="h-4 w-4" />
            <span className="sr-only sm:not-sr-only">{sending ? 'Sending' : 'Send'}</span>
          </button>
        </form>
        {sendError && (
          <p role="alert" className="border-t border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">{sendError}</p>
        )}
        {sendStatus && (
          <p role="status" className="border-t border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">{sendStatus}</p>
        )}
      </section>
    </div>
  );
}
