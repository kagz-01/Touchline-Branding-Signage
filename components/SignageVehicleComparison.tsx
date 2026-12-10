'use client';

import { useState } from 'react';

export interface VehicleWrapOption {
  type: string;
  fullWrap: string;
  halfWrap: string;
  impressions: string;
  lifespan: string;
  bestFor: string;
  coverage: string;
}

export function SignageVehicleComparison({ vehicles }: { vehicles: VehicleWrapOption[] }) {
  const [activeVehicle, setActiveVehicle] = useState(0);
  const current = vehicles[activeVehicle];

  return (
    <>
      <div className="flex flex-wrap justify-center gap-2 mb-10">
        {vehicles.map((v, idx) => (
          <button
            key={v.type}
            onClick={() => setActiveVehicle(idx)}
            className={`px-4 py-2 rounded-full text-xs font-mono tracking-wider uppercase transition-all ${
              activeVehicle === idx
                ? 'bg-[#0070f3] text-white font-bold shadow-md'
                : 'bg-[var(--surface)] text-[var(--text-muted)] border border-[var(--border)] hover:border-[#0070f3]'
            }`}
          >
            {v.type}
          </button>
        ))}
      </div>

      <div className="card-surface rounded-[var(--radius-lg)] p-8 sm:p-12 border border-[var(--border)] max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-[var(--border)] gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)]">
              Vehicle Category
            </span>
            <h3 className="font-display text-3xl text-[var(--text)] mt-1">{current.type}</h3>
          </div>
          <span className="font-mono text-xs text-[var(--text-muted)] bg-[var(--bg-soft)] px-3 py-1.5 rounded-full border border-[var(--border)]">
            {current.coverage}
          </span>
        </div>

        <p className="text-base text-[var(--text)] leading-relaxed mb-8">{current.bestFor}</p>

        <div className="grid sm:grid-cols-2 gap-6">
          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
            <span className="text-xs font-mono text-[var(--text-muted)] block mb-1">FULL WRAP ESTIMATE</span>
            <span className="text-base font-bold text-[var(--accent-text)]">{current.fullWrap}</span>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
            <span className="text-xs font-mono text-[var(--text-muted)] block mb-1">HALF WRAP / SPOT</span>
            <span className="text-base font-bold text-[var(--text)]">{current.halfWrap}</span>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
            <span className="text-xs font-mono text-[var(--text-muted)] block mb-1">POTENTIAL DAILY IMPRESSIONS (EST.)</span>
            <span className="text-base font-semibold text-[var(--text)]">{current.impressions}</span>
          </div>
          <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
            <span className="text-xs font-mono text-[var(--text-muted)] block mb-1">EXPECTED SERVICE LIFE</span>
            <span className="text-base font-semibold text-[var(--text)]">{current.lifespan}</span>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[var(--text-muted)]">
            Impression figures are estimates, not measured audience counts. Actual reach depends on route, traffic, and time in view. Vehicle coverage varies by model; vinyl service life depends on material, exposure, and care.
          </p>
        </div>
      </div>
    </>
  );
}
