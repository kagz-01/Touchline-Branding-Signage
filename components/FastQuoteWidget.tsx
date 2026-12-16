'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '@/lib/whatsapp';

interface FastQuoteWidgetProps {
  initialBrand?: 'branding' | 'signage';
  showDivisionSelector?: boolean;
}

export function FastQuoteWidget({
  initialBrand = 'branding',
  showDivisionSelector = true,
}: FastQuoteWidgetProps = {}) {
  const [division, setDivision] = useState<'branding' | 'signage'>(initialBrand);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [service, setService] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const pendingRequest = useRef<{ fingerprint: string; id: string } | null>(null);
  const renderedAt = useRef(Date.now() - 3000);

  const services =
    division === 'branding'
      ? [
          'Screen Printed & DTF T-Shirts',
          'Executive Embroidered Polos',
          'Corporate Gift Sets & Drinkware',
          'Staff Uniforms & Overalls',
          'Tender-Scale Bulk Merchandise',
          'Other / Custom Sourcing',
        ]
      : [
          '3D Fabricated Acrylic / Steel Letters',
          'Backlit LED Lightbox Signs',
          'Commercial Vehicle & Fleet Wraps',
          'Roadside Pylon & Monument Signs',
          'Interior Reception & Wayfinding',
          'Other / Full Site Signage',
        ];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !service) {
      setError('Please fill in your name, phone number, and select a service.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const payload = {
        brand: division,
        fullName: fullName.trim(),
        companyName: companyName.trim(),
        phone: phone.trim(),
        service,
        message: `Fast quote request submitted via the Touchline ${division === 'branding' ? 'Branding' : 'Signage'} quote form.`,
        renderedAt: renderedAt.current,
      };
      const fingerprint = JSON.stringify(payload);
      const requestId = pendingRequest.current?.fingerprint === fingerprint
        ? pendingRequest.current.id
        : crypto.randomUUID();
      pendingRequest.current = { fingerprint, id: requestId };

      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, requestId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit request.');
      }

      pendingRequest.current = null;
      setSubmittedId(data.id || 'OK');
      setSubmitting(false);
    } catch (err: unknown) {
      setSubmitting(false);
      setError(err instanceof Error ? err.message : 'Could not submit. Please try again.');
    }
  }

  if (submittedId) {
    return (
      <div className="card-surface p-6 sm:p-10 rounded-[var(--radius-lg)] border border-emerald-500/30 text-center animate-fade-in" role="status" aria-live="polite">
        <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="font-display text-2xl text-[var(--text)] mb-2">
          Quote request received
        </h3>
        <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto mb-6">
          Thank you, <span className="font-medium text-[var(--text)]">{fullName}</span>. Our team will review your brief and follow up by phone or WhatsApp to discuss scope and pricing.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href={buildWhatsAppUrl(
              buildWhatsAppMessage(`I submitted a quote request for ${service}. Please help me with the next steps.`),
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary text-xs px-5 py-2.5 min-h-11 flex items-center"
          >
            Continue on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmittedId(null);
              setService('');
            }}
            className="btn-secondary text-xs px-5 py-2.5 min-h-11"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card-surface p-5 sm:p-10 rounded-[var(--radius-lg)] border border-[var(--border)] shadow-xl relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent-text)] block mb-1">
            Project details
          </span>
          <h3 className="font-display text-2xl sm:text-3xl text-[var(--text)]">
            Tell us about your project
          </h3>
        </div>

        {showDivisionSelector && (
          <div
            role="group"
            aria-label="Choose a service division"
            className="inline-flex p-1 rounded-xl bg-[var(--bg-soft)] border border-[var(--border)] gap-1"
          >
            <button
              type="button"
              aria-pressed={division === 'branding'}
              onClick={() => {
                setDivision('branding');
                setService('');
              }}
              className={`min-h-11 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all ${
                division === 'branding'
                  ? 'bg-[#c8960c] text-neutral-950 shadow font-semibold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              Branding (Merch)
            </button>
            <button
              type="button"
              aria-pressed={division === 'signage'}
              onClick={() => {
                setDivision('signage');
                setService('');
              }}
              className={`min-h-11 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all ${
                division === 'signage'
                  ? 'bg-[#0070f3] text-white shadow font-semibold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              Signage (Fabrication)
            </button>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex min-w-0 flex-col gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
              Your Name <span className="text-[var(--accent-text)]">*</span>
            </span>
            <input
              type="text"
              required
              placeholder="e.g. Samuel Mutua"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full min-w-0 bg-[var(--bg)] border border-[var(--border)] px-4 py-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] rounded-[var(--radius-sm)] focus:border-[var(--accent-focus)] focus:outline-none transition-colors"
            />
          </label>

          <label className="flex min-w-0 flex-col gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
              Phone / WhatsApp <span className="text-[var(--accent-text)]">*</span>
            </span>
            <input
              type="tel"
              required
              placeholder="07XX XXX XXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full min-w-0 bg-[var(--bg)] border border-[var(--border)] px-4 py-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] rounded-[var(--radius-sm)] focus:border-[var(--accent-focus)] focus:outline-none transition-colors"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex min-w-0 flex-col gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
              Company / Organisation <span className="text-xs font-normal opacity-60">(Optional)</span>
            </span>
            <input
              type="text"
              placeholder="e.g. Apex Logistics Ltd"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full min-w-0 bg-[var(--bg)] border border-[var(--border)] px-4 py-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] rounded-[var(--radius-sm)] focus:border-[var(--accent-focus)] focus:outline-none transition-colors"
            />
          </label>

          <label className="flex min-w-0 flex-col gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
              Service Category <span className="text-[var(--accent-text)]">*</span>
            </span>
            <select
              required
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="w-full min-w-0 bg-[var(--bg)] border border-[var(--border)] px-4 py-3 text-sm text-[var(--text)] rounded-[var(--radius-sm)] focus:border-[var(--accent-focus)] focus:outline-none transition-colors appearance-none"
            >
              <option value="">Select a service category</option>
              {services.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && (
          <div role="alert" className="p-3 bg-red-100 dark:bg-red-900/30 border border-red-500/20 rounded text-xs text-red-800 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto min-h-11 btn-primary px-7 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Sending Request...' : 'Send Quote Request →'}
          </button>
        </div>
      </form>
    </div>
  );
}

