'use client';

import { useState } from 'react';

export function DeliveryPlanningRequest() {
  const [destination, setDestination] = useState('');
  const [quantity, setQuantity] = useState('');
  const [requestedDate, setRequestedDate] = useState('');
  const [timing, setTiming] = useState<'flexible' | 'time-sensitive'>('flexible');

  const quantityValue = Number(quantity);
  const quantitySummary =
    Number.isSafeInteger(quantityValue) && quantityValue > 0
      ? `${quantityValue} units`
      : 'Not provided';
  const quoteParams = new URLSearchParams({
    brand: 'branding',
    service: 'Merchandise delivery planning',
    source: 'branding-delivery-planner',
    brief: [
      `Destination: ${destination.trim() || 'Not provided'}.`,
      `Quantity: ${quantitySummary}.`,
      `Requested delivery date: ${requestedDate || 'Not specified'}.`,
      timing === 'time-sensitive'
        ? 'The customer has a time-sensitive request; please confirm feasibility and any additional charges.'
        : 'The customer has a flexible timeline; please confirm the available schedule.',
    ].join(' '),
  });

  return (
    <div className="card-theme rounded-[var(--radius-lg)] border border-[var(--border)] p-6 shadow-xl md:p-10">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <span className="mb-1 block font-mono text-xs font-bold uppercase tracking-widest text-[var(--accent-text)]">
            Delivery planning request
          </span>
          <h3 className="font-display text-2xl text-[var(--text)] md:text-3xl">
            Share Your Delivery Requirements
          </h3>
        </div>
        <span className="rounded-full bg-[var(--accent)]/10 px-3 py-1.5 font-mono text-xs font-semibold text-[var(--accent-text)]">
          Dates confirmed by quote
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="flex flex-col gap-2 sm:col-span-2">
            <span className="text-sm font-semibold text-[var(--text)]">
              Destination <span className="font-normal text-[var(--text-muted)]">(county, town, or delivery location)</span>
            </span>
            <input
              type="text"
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              maxLength={120}
              autoComplete="address-level2"
              placeholder="e.g. Kisumu, Kisumu County"
              className="min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-focus)] focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--text)]">Order quantity</span>
            <input
              type="number"
              min="1"
              step="1"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              inputMode="numeric"
              placeholder="Enter units"
              className="min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-focus)] focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--text)]">
              Requested delivery date <span className="font-normal text-[var(--text-muted)]">(optional)</span>
            </span>
            <input
              type="date"
              value={requestedDate}
              onChange={(event) => setRequestedDate(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] focus:border-[var(--accent-focus)] focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-2 sm:col-span-2">
            <span className="text-sm font-semibold text-[var(--text)]">Timeline preference</span>
            <select
              value={timing}
              onChange={(event) => {
                const value = event.target.value;
                if (value === 'flexible' || value === 'time-sensitive') {
                  setTiming(value);
                }
              }}
              className="min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] focus:border-[var(--accent-focus)] focus:outline-none"
            >
              <option value="flexible">Flexible — confirm the available schedule</option>
              <option value="time-sensitive">Time-sensitive — ask about feasibility</option>
            </select>
          </label>
        </div>

        <div className="rounded-lg border border-[var(--accent)]/20 bg-[var(--accent)]/5 p-5">
          <h4 className="font-display text-lg text-[var(--text)]">What happens next?</h4>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
            Your details will be added to a quote request. The team will confirm production
            capacity, delivery options, timing, and any applicable charges before you commit.
          </p>
          <a
            href={`/book?${quoteParams.toString()}`}
            className="btn-primary mt-5 inline-flex min-h-11 items-center gap-2 px-4 text-sm font-semibold"
          >
            Continue to quote request <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </div>
  );
}
