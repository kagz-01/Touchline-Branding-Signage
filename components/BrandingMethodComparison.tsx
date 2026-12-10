'use client';

import { useState } from 'react';

export interface PrintMethodComparison {
  method: string;
  bestFor: string;
  durability: string;
  cost: string;
  turnaround: string;
  minQty: string;
  colorLimit: string;
  technique: string;
}

export function BrandingMethodComparison({ methods }: { methods: PrintMethodComparison[] }) {
  const [activeComparison, setActiveComparison] = useState(0);
  const current = methods[activeComparison];

  return (
    <>
      <div className="flex flex-wrap justify-center gap-2 mb-10">
        {methods.map((item, idx) => (
          <button
            key={item.method}
            onClick={() => setActiveComparison(idx)}
            className={`px-4 py-2 rounded-full text-xs font-mono tracking-wider uppercase transition-all ${
              activeComparison === idx
                ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold shadow-md'
                : 'bg-[var(--surface)] text-[var(--text-muted)] border border-[var(--border)] hover:border-[var(--accent)]'
            }`}
          >
            {item.method}
          </button>
        ))}
      </div>

      <div className="card-surface rounded-[var(--radius-lg)] p-8 sm:p-12 border border-[var(--border)] max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-[var(--border)] gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)]">
              Selected Production Method
            </span>
            <h3 className="font-display text-3xl text-[var(--text)] mt-1">{current.method}</h3>
          </div>
          <span className="font-mono text-xs text-[var(--text-muted)] bg-[var(--bg-soft)] px-3 py-1.5 rounded-full border border-[var(--border)]">
            {current.minQty}
          </span>
        </div>

        <p className="text-base text-[var(--text)] leading-relaxed mb-8">{current.technique}</p>

        <div className="grid sm:grid-cols-2 gap-6">
          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
            <span className="text-xs font-mono text-[var(--text-muted)] block mb-1">BEST APPLICATION</span>
            <span className="text-sm font-semibold text-[var(--text)]">{current.bestFor}</span>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
            <span className="text-xs font-mono text-[var(--text-muted)] block mb-1">WASH DURABILITY</span>
            <span className="text-sm font-semibold text-[var(--text)]">{current.durability}</span>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
            <span className="text-xs font-mono text-[var(--text-muted)] block mb-1">TYPICAL TURNAROUND</span>
            <span className="text-sm font-semibold text-[var(--text)]">{current.turnaround}</span>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
            <span className="text-xs font-mono text-[var(--text-muted)] block mb-1">COLOR PALETTE</span>
            <span className="text-sm font-semibold text-[var(--text)]">{current.colorLimit}</span>
          </div>
        </div>
      </div>
    </>
  );
}
