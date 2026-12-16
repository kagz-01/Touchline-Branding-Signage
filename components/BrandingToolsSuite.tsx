'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

const BrandingBudgetPlanner = dynamic(
  () => import('./BrandingBudgetPlanner').then((m) => m.BrandingBudgetPlanner),
  {
    ssr: false,
    loading: () => (
      <div className="card-surface rounded-[var(--radius-lg)] border border-[var(--border)] p-10 text-center text-sm text-[var(--text-muted)] animate-pulse">
        Loading Merchandise Budget Planner...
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
        Loading Tender Readiness Checklist...
      </div>
    ),
  }
);

export function BrandingToolsSuite() {
  const [activeToolTab, setActiveToolTab] = useState<'planner' | 'tender'>('planner');

  return (
    <>
      <div className="flex justify-center mb-8">
        <div className="inline-flex p-1.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
          <button
            onClick={() => setActiveToolTab('planner')}
            className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeToolTab === 'planner'
                ? 'bg-[#c8960c] text-neutral-950 font-bold shadow-md'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            Merchandise Budget Planner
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
            Tender Readiness Checklist
          </button>
        </div>
      </div>

      <div>
        {activeToolTab === 'planner' ? <BrandingBudgetPlanner /> : <TenderComplianceChecker />}
      </div>
    </>
  );
}
