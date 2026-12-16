'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const TENDER_CATEGORIES = [
  {
    name: 'Understand the opportunity',
    items: [
      { id: 'requirements', label: 'Review eligibility rules, mandatory criteria, and returnable schedules.' },
      { id: 'scope', label: 'Record the scope, quantities, specifications, delivery locations, and dates.' },
      { id: 'evaluation', label: 'Map evaluation criteria to the evidence your response must include.' },
      { id: 'deadlines', label: 'Note the clarification deadline, submission method, and closing date and time.' },
    ],
  },
  {
    name: 'Documents and eligibility',
    items: [
      { id: 'forms', label: 'Complete the tender-specific forms and declarations, with required signatures.' },
      { id: 'business-details', label: 'Check requested registration, ownership, and authorised-signatory details.' },
      { id: 'tax-documents', label: 'Confirm whether a current tax-compliance certificate or other tax documents are requested.' },
      { id: 'other-evidence', label: 'Check whether bid security, licences, certifications, or other evidence is required, including its exact format and validity.' },
    ],
  },
  {
    name: 'Offer and delivery',
    items: [
      { id: 'specifications', label: 'Match each branding or signage specification to the offered product, material, and supporting evidence.' },
      { id: 'samples', label: 'Prepare samples, artwork proofs, colour references, or test reports only where requested.' },
      { id: 'pricing', label: 'Complete the pricing schedule in the requested format and follow its instructions for taxes and delivery costs.' },
      { id: 'delivery', label: 'Confirm production lead time, delivery or installation plan, packaging, warranty, and after-sales obligations.' },
    ],
  },
  {
    name: 'Submit and follow up',
    items: [
      { id: 'format', label: 'Check file formats, signatures, naming, copies, and envelope or portal instructions.' },
      { id: 'submission', label: 'Allow time to submit before the deadline and retain proof of submission.' },
      { id: 'records', label: 'Keep a copy of the exact offer and note the tender reference, bid validity, and clarification contact.' },
    ],
  },
];

const TENDER_CHECKLIST_STORAGE_KEY = 'touchline-branding-tender-checklist-v1';
const TENDER_CHECKLIST_ITEM_IDS = new Set(
  TENDER_CATEGORIES.flatMap((category) => category.items.map((item) => item.id))
);

export function TenderComplianceChecker() {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [expandedCategory, setExpandedCategory] = useState<string | null>('Understand the opportunity');
  const [storageStatus, setStorageStatus] = useState<'loading' | 'saved' | 'unavailable'>('loading');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(TENDER_CHECKLIST_STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
          const validChecks: Record<string, boolean> = {};
          for (const [id, value] of Object.entries(parsed)) {
            if (TENDER_CHECKLIST_ITEM_IDS.has(id) && typeof value === 'boolean') {
              validChecks[id] = value;
            }
          }
          setCheckedItems(validChecks);
        }
      }
      setStorageStatus('saved');
    } catch (error) {
      console.error('[tender-checklist] unable to load saved progress:', error);
      setStorageStatus('unavailable');
    }
  }, []);

  useEffect(() => {
    if (storageStatus !== 'saved') return;

    try {
      if (Object.values(checkedItems).some(Boolean)) {
        window.localStorage.setItem(TENDER_CHECKLIST_STORAGE_KEY, JSON.stringify(checkedItems));
      } else {
        window.localStorage.removeItem(TENDER_CHECKLIST_STORAGE_KEY);
      }
    } catch (error) {
      console.error('[tender-checklist] unable to save progress:', error);
      setStorageStatus('unavailable');
    }
  }, [checkedItems, storageStatus]);

  const toggleItem = (id: string) => {
    setCheckedItems((previous) => ({ ...previous, [id]: !previous[id] }));
  };

  const allItems = TENDER_CATEGORIES.flatMap((category) => category.items);
  const checkedCount = allItems.filter((item) => checkedItems[item.id]).length;
  const progress = Math.round((checkedCount / allItems.length) * 100);
  const reviewedSections = TENDER_CATEGORIES.filter((category) =>
    category.items.every((item) => checkedItems[item.id])
  ).length;

  return (
    <div className="space-y-6">
      <div className="card-surface rounded-2xl p-6 sm:p-8 border border-[var(--border)] shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-6 pb-4 border-b border-[var(--border)]">
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text)]">
              Tender Readiness Checklist
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
              A preparation aid for branding and signage bids. Requirements depend on the specific buyer and tender;
              review the issued documents before marking a step complete.
            </p>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 font-semibold w-fit shrink-0">
            General guide
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
          <div className="card-surface p-4 rounded-xl border border-[var(--border)] text-center shadow-xs">
            <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-wider block mb-1">
              Steps reviewed
            </span>
            <span className="font-display text-2xl sm:text-4xl font-bold text-[var(--accent-text)] block">
              {checkedCount}/{allItems.length}
            </span>
            <span className="text-[10px] font-mono text-[var(--text-muted)]">{progress}% checked</span>
          </div>

          <div className="card-surface p-4 rounded-xl border border-[var(--border)] text-center shadow-xs">
            <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-wider block mb-1">
              Still to review
            </span>
            <span className="font-display text-2xl sm:text-4xl font-bold text-[var(--text)] block">
              {allItems.length - checkedCount}
            </span>
            <span className="text-[10px] font-mono text-[var(--text-muted)]">preparation steps</span>
          </div>

          <div className="card-surface p-4 rounded-xl border border-[var(--border)] text-center shadow-xs">
            <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase tracking-wider block mb-1">
              Sections reviewed
            </span>
            <span className="font-display text-2xl sm:text-4xl font-bold text-[var(--text)] block">
              {reviewedSections}/{TENDER_CATEGORIES.length}
            </span>
            <span className="text-[10px] font-mono text-[var(--text-muted)]">all steps checked</span>
          </div>
        </div>

        <div className="space-y-2">
          <div
            role="progressbar"
            aria-label="Tender preparation steps reviewed"
            aria-valuemin={0}
            aria-valuemax={allItems.length}
            aria-valuenow={checkedCount}
            className="h-2.5 bg-[var(--bg-soft)] rounded-full overflow-hidden border border-[var(--border)]"
          >
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[11px] font-mono text-[var(--text-muted)]">
            {checkedCount === allItems.length
              ? 'All preparation steps are marked reviewed. This is not a compliance determination.'
              : `${allItems.length - checkedCount} preparation steps remain unchecked.`}
          </p>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p aria-live="polite" className="text-xs leading-relaxed text-[var(--text-muted)]">
            {storageStatus === 'loading'
              ? 'Loading saved progress…'
              : storageStatus === 'saved'
                ? 'Progress is saved in this browser on this device only; tender documents are not uploaded.'
                : 'Browser storage is unavailable. Progress may be lost when you leave this page.'}
          </p>
          {checkedCount > 0 && (
            <button
              type="button"
              onClick={() => setCheckedItems({})}
              className="text-xs font-semibold text-[var(--accent-text)] underline underline-offset-2 self-start sm:self-auto"
            >
              Clear progress
            </button>
          )}
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[var(--text-muted)]">
          A checked step means you reviewed it, not that Touchline has verified your documents or eligibility. If an
          item does not apply, confirm that against the tender instructions. For Kenyan public procurement,{' '}
          <a
            href="https://ppra.go.ke/standard-tender-documents/"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-[var(--accent-text)] underline underline-offset-2"
          >
            PPRA publishes current standard tender documents by procurement type
          </a>
          ; use the matching document and the procuring entity&apos;s issued tender.
        </p>
      </div>

      <div className="space-y-3">
        {TENDER_CATEGORIES.map((category, index) => {
          const isExpanded = expandedCategory === category.name;
          const completedCount = category.items.filter((item) => checkedItems[item.id]).length;
          const categoryId = `tender-checklist-section-${index}`;

          return (
            <div
              key={category.name}
              className="card-surface rounded-xl border border-[var(--border)] overflow-hidden shadow-xs"
            >
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls={categoryId}
                onClick={() => setExpandedCategory(isExpanded ? null : category.name)}
                className="w-full flex items-center justify-between gap-3 p-4 sm:p-5 text-left hover:bg-[var(--bg-soft)] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      completedCount === category.items.length ? 'bg-emerald-500' : 'bg-[var(--accent)]'
                    }`}
                  />
                  <div>
                    <h4 className="font-display text-base font-bold text-[var(--text)]">{category.name}</h4>
                    <span className="text-[11px] font-mono text-[var(--text-muted)]">
                      {completedCount} of {category.items.length} steps reviewed
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-[var(--bg-soft)] border border-[var(--border)] text-[var(--text)]">
                    {Math.round((completedCount / category.items.length) * 100)}%
                  </span>
                  <svg
                    aria-hidden="true"
                    className={`w-4 h-4 text-[var(--text-muted)] transition-transform duration-300 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {isExpanded && (
                <div
                  id={categoryId}
                  className="px-4 sm:px-5 pb-5 pt-2 border-t border-[var(--border)] bg-[var(--surface)] space-y-2.5"
                >
                  {category.items.map((item) => (
                    <label
                      key={item.id}
                      className="flex items-start gap-3 p-3 rounded-lg bg-[var(--bg-soft)] hover:bg-[var(--border)]/30 cursor-pointer border border-[var(--border)] transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={checkedItems[item.id] || false}
                        disabled={storageStatus === 'loading'}
                        onChange={() => toggleItem(item.id)}
                        className="mt-0.5 w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)] cursor-pointer shrink-0"
                      />
                      <span
                        className={`text-xs sm:text-sm font-medium ${
                          checkedItems[item.id] ? 'text-[var(--text-muted)]' : 'text-[var(--text)]'
                        }`}
                      >
                        {item.label}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="card-surface rounded-2xl p-6 sm:p-8 border border-[var(--border)] text-center shadow-xs">
        <h4 className="font-display text-lg font-bold text-[var(--text)] mb-2">
          Need a quote for items in your tender?
        </h4>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] mb-5 max-w-xl mx-auto leading-relaxed">
          Ask for an itemized quote based on your product, branding, quantity, and delivery specifications. Share only
          the information needed for your request.
        </p>
        <Link
          href="/book?brand=branding&service=Not+sure+%2F+other&source=tender-readiness-checklist&brief=Please+help+quote+the+branding+or+signage+items+in+my+tender.+I+can+share+the+relevant+specifications%2C+quantities%2C+and+delivery+requirements."
          className="btn-primary text-xs font-semibold py-2.5 px-6 inline-flex items-center gap-2"
        >
          <span>Request a tender-specific quote</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
