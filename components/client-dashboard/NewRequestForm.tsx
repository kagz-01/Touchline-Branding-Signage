'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import AccountIcon, { type AccountIconName } from './AccountIcon';
import { AccountPageHeader } from './AccountUI';

type RequestType = 'quote' | 'rate_card' | 'delivery_note' | 'invoice' | 'general';
type Priority = 'low' | 'normal' | 'high' | 'urgent';

const TYPES: { value: RequestType; label: string; desc: string; icon: AccountIconName }[] = [
  { value: 'quote',         label: 'Request a Quote',   desc: 'Get pricing for a new project',           icon: 'quote' },
  { value: 'rate_card',     label: 'Request a Rate Card', desc: 'Ask for current pricing for a service',  icon: 'ratecard' },
  { value: 'invoice',       label: 'Request Invoice',   desc: 'Get an invoice for completed work',        icon: 'invoice' },
  { value: 'delivery_note', label: 'Delivery Note',     desc: 'Request a delivery note for your order',   icon: 'delivery' },
  { value: 'general',       label: 'General Request',   desc: 'Any other inquiry or support needed',      icon: 'general' },
];

export default function NewRequestForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedType = searchParams?.get('type');
  const preType: RequestType = requestedType === 'rate_card'
    || requestedType === 'delivery_note'
    || requestedType === 'invoice'
    || requestedType === 'general'
    ? requestedType
    : 'quote';
  const requestedDivision = searchParams?.get('division');
  const initialDivision = requestedDivision === 'branding' || requestedDivision === 'signage'
    ? requestedDivision
    : 'hub';

  const [step, setStep]           = useState(1);
  const [type, setType]           = useState<RequestType>(preType);
  const [title, setTitle]         = useState('');
  const [description, setDesc]    = useState('');
  const [priority, setPriority]   = useState<Priority>('normal');
  const [division, setDivision]   = useState<'branding' | 'signage' | 'hub'>(initialDivision);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]         = useState('');
  const titleRef = useRef<HTMLInputElement>(null);
  const pendingSubmission = useRef<{ fingerprint: string; requestId: string } | null>(null);
  const isTitleValid = title.trim().length >= 3 && title.trim().length <= 120;
  const isDescriptionValid = description.trim().length >= 10 && description.trim().length <= 2000;

  useEffect(() => { if (step === 2) titleRef.current?.focus(); }, [step]);

  const submit = async () => {
    setSubmitting(true);
    setError('');
    const request = { type, title, description, priority, division };
    const fingerprint = JSON.stringify(request);
    const requestId = pendingSubmission.current?.fingerprint === fingerprint
      ? pendingSubmission.current.requestId
      : crypto.randomUUID();
    pendingSubmission.current = { fingerprint, requestId };
    try {
      const res = await fetch('/api/client/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...request, requestId }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          res.status === 422
            ? 'Use 3–120 characters for the title and 10–2,000 characters for the description, then try again.'
            : 'We could not submit your request. Please try again.',
        );
      }
      router.push(`/client-dashboard/requests/${data.request.id}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'We could not submit your request. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <AccountPageHeader
        title="New request"
        description="Tell us what you need. The Touchline team will review the details and confirm next steps."
      />

      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
              step > s ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-ink)]' :
              step === s ? 'border-[var(--accent)] text-[var(--accent-text)]' :
              'border-[var(--border)] text-[var(--text-muted)]'
            }`}>{step > s ? <AccountIcon name="check" className="h-4 w-4" /> : s}</span>
            {s < 3 && <div className={`flex-1 h-px w-8 ${step > s ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'}`} />}
          </div>
        ))}
        <span className="ml-2 text-xs text-[var(--text-muted)]">
          {step === 1 ? 'Request type' : step === 2 ? 'Details' : 'Review'}
        </span>
      </div>

      {/* Step 1: Type selection */}
      {step === 1 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-[var(--text)]">What do you need?</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                aria-pressed={type === t.value}
                onClick={() => setType(t.value)}
                className={`min-h-32 text-left p-4 rounded-2xl border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-focus)] ${
                  type === t.value
                    ? 'border-[var(--accent)] bg-[var(--surface)] shadow-sm'
                    : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]'
                }`}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--bg-soft)] text-[var(--accent-text)]">
                  <AccountIcon name={t.icon} />
                </span>
                <p className="mt-2 font-semibold text-sm text-[var(--text)]">{t.label}</p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">{t.desc}</p>
              </button>
            ))}
          </div>
          <button onClick={() => setStep(2)} className="btn-primary flex min-h-12 w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold">
            Continue
            <AccountIcon name="chevron" className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Step 2: Details */}
      {step === 2 && (
        <div className="space-y-5">
          <div>
            <label htmlFor="request-title" className="block text-sm font-medium text-[var(--text)] mb-2">Request title *</label>
            <input
              ref={titleRef}
              id="request-title"
              name="title"
              required
              minLength={3}
              maxLength={120}
              aria-invalid={Boolean(title.trim()) && !isTitleValid}
              aria-describedby="request-title-hint"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder={type === 'quote'
                ? 'e.g. 500 branded polo shirts for AGM'
                : type === 'rate_card'
                  ? 'e.g. Current signage rate card'
                  : type === 'invoice'
                    ? 'e.g. Invoice for signage installation'
                    : 'Brief title…'}
              className="w-full px-4 py-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-focus)] transition-colors"
            />
            <p id="request-title-hint" className="mt-1 text-xs text-[var(--text-muted)]">Use 3–120 characters.</p>
          </div>
          <div>
            <label htmlFor="request-description" className="block text-sm font-medium text-[var(--text)] mb-2">Description *</label>
            <textarea
              id="request-description"
              name="description"
              required
              minLength={10}
              maxLength={2000}
              aria-invalid={Boolean(description.trim()) && !isDescriptionValid}
              aria-describedby="request-description-hint"
              value={description}
              onChange={(e) => {
                setDesc(e.target.value);
                setError('');
              }}
              rows={5}
              placeholder="Provide as much detail as possible — quantities, specifications, deadlines, budget range…"
              className="w-full px-4 py-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-focus)] transition-colors resize-none"
            />
            <p id="request-description-hint" className="mt-1 text-xs text-[var(--text-muted)]">Use 10–2,000 characters.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="request-division" className="block text-sm font-medium text-[var(--text)] mb-2">Division</label>
              <select
                id="request-division"
                name="division"
                value={division}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === 'hub' || value === 'branding' || value === 'signage') {
                    setDivision(value);
                  }
                }}
                className="w-full px-4 py-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:border-[var(--accent-focus)] transition-colors"
              >
                <option value="hub">Not sure</option>
                <option value="branding">Branding</option>
                <option value="signage">Signage</option>
              </select>
            </div>
            <div>
              <label htmlFor="request-priority" className="block text-sm font-medium text-[var(--text)] mb-2">Priority</label>
              <select
                id="request-priority"
                name="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full px-4 py-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:border-[var(--accent-focus)] transition-colors"
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface)] transition-colors font-medium text-sm">
              <AccountIcon name="chevron" className="h-4 w-4 rotate-180" />
              Back
            </button>
            <button
              onClick={() => { if (isTitleValid && isDescriptionValid) setStep(3); }}
              disabled={!isTitleValid || !isDescriptionValid}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl btn-primary py-3 font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Review
              <AccountIcon name="chevron" className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Review */}
      {step === 3 && (
        <div className="space-y-5">
          <div className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] space-y-4">
            <div className="flex justify-between items-start">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--bg-soft)] text-[var(--accent-text)]">
                <AccountIcon name={TYPES.find((t) => t.value === type)?.icon ?? 'request'} />
              </span>
              <span className="text-xs font-mono uppercase text-[var(--text-muted)] bg-[var(--bg-soft)] px-2 py-1 rounded">{type.replace('_', ' ')}</span>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)] uppercase font-mono tracking-wider mb-1">Title</p>
              <p className="font-semibold text-[var(--text)]">{title}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)] uppercase font-mono tracking-wider mb-1">Description</p>
              <p className="text-sm text-[var(--text)] whitespace-pre-wrap">{description}</p>
            </div>
            <div className="flex gap-6">
              <div>
                <p className="text-xs text-[var(--text-muted)] uppercase font-mono tracking-wider mb-1">Division</p>
                <p className="text-sm capitalize text-[var(--text)]">{division}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-muted)] uppercase font-mono tracking-wider mb-1">Priority</p>
                <p className="text-sm capitalize text-[var(--text)]">{priority}</p>
              </div>
            </div>
          </div>
          {error && <p role="alert" className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 px-4 py-3 rounded-xl">{error}</p>}
          <div className="flex gap-3">
            <button onClick={() => { setError(''); setStep(2); }} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface)] transition-colors font-medium text-sm">
              <AccountIcon name="chevron" className="h-4 w-4 rotate-180" />
              Edit
            </button>
            <button
              onClick={submit}
              disabled={submitting}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl btn-primary py-3 font-semibold disabled:opacity-50"
            >
              {submitting ? 'Sending…' : 'Submit request'}
              {!submitting && <AccountIcon name="check" className="h-4 w-4" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

