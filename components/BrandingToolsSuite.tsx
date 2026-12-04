'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

const BrandingROICalculator = dynamic(
  () => import('./BrandingROICalculator').then((m) => m.BrandingROICalculator),
  {
    ssr: false,
    loading: () => (
      <div className="card-surface rounded-[var(--radius-lg)] border border-[var(--border)] p-10 text-center text-sm text-[var(--text-muted)] animate-pulse">
        Loading Merchandise ROI Simulator...
      </div>
    ),
  }
);

const TenderComplianceChecker = dynamic(
  () => import('./TenderComplianceChecker').then((m) => m.TenderComplianceChecker),
  {
    ssr: false,
    loading: () => (
      <div className="card-surface rounded-[var(--radius-lg)] border border-[var(--border)] p-10 text-center text-sm text-[var(--text-muted)] animate-pulse">
        Loading Tender Compliance Auditor...
      </div>
    ),
  }
);

export function BrandingToolsSuite() {
  const [activeToolTab, setActiveToolTab] = useState<'roi' | 'tender'>('roi');

  return (
    <>
      <div className="flex justify-center mb-8">
        <div className="inline-flex p-1.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
          <button
            onClick={() => setActiveToolTab('roi')}
            className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeToolTab === 'roi'
                ? 'bg-[#c8960c] text-neutral-950 font-bold shadow-md'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            Merchandise ROI &amp; Reach Simulator
          </button>
          <button
            id="tender-checker"
            onClick={() => setActiveToolTab('tender')}
            className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeToolTab === 'tender'
                ? 'bg-[#c8960c] text-neutral-950 font-bold shadow-md'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            Tender Compliance Auditor
          </button>
        </div>
      </div>

      <div>
        {activeToolTab === 'roi' ? <BrandingROICalculator /> : <TenderComplianceChecker />}
      </div>
    </>
  );
}
