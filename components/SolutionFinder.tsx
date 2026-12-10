'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { trackHciEvent } from '@/lib/hci-analytics';
import {
  PROJECT_SCOPES,
  SOLUTION_NEEDS,
  SOLUTION_RECOMMENDATIONS,
  type ProjectScope,
  type SolutionDivisionChoice,
  type SolutionNeed,
  type SolutionRecommendation,
} from '@/config/solution-finder';

type Step = 1 | 2 | 3 | 4;

const DIVISION_OPTIONS: {
  id: SolutionDivisionChoice;
  label: string;
  description: string;
  color: string;
}[] = [
  {
    id: 'branding',
    label: 'Branding & merchandise',
    description: 'Apparel, gifts, and branded items.',
    color: '#c8960c',
  },
  {
    id: 'signage',
    label: 'Signage & graphics',
    description: 'Signs, wayfinding, and display graphics.',
    color: '#0070f3',
  },
  {
    id: 'both',
    label: 'Both or not sure yet',
    description: 'See a few starting points across both.',
    color: '#8b5cf6',
  },
];

const SCOPE_NOTES: Record<ProjectScope, string> = {
  single: 'You’re planning for one location or order.',
  'multi-site': 'You may have a multi-site or larger quantity requirement.',
  'event-tender': 'There may be an event date or formal tender requirements.',
  undecided: 'You’re still working out the project scope.',
};

function getQuoteHref(
  divisionChoice: SolutionDivisionChoice,
  selectedNeeds: SolutionNeed[],
  scope: ProjectScope,
  recommendations: SolutionRecommendation[],
) {
  const shortlistedDivisions = new Set(recommendations.map(({ division }) => division));
  const selectedNeedDivisions = new Set(
    SOLUTION_NEEDS
      .filter((need) => selectedNeeds.includes(need.id))
      .map(({ division }) => division),
  );
  const selectedDivision = shortlistedDivisions.size === 1
    ? [...shortlistedDivisions][0]
    : selectedNeedDivisions.size === 1
      ? [...selectedNeedDivisions][0]
      : divisionChoice === 'signage'
        ? 'signage'
        : 'branding';
  const briefDivision = (
    shortlistedDivisions.size > 1
    || selectedNeedDivisions.size > 1
    || (
      shortlistedDivisions.size === 0
      && selectedNeedDivisions.size === 0
      && divisionChoice === 'both'
    )
  )
    ? 'Both or not sure yet'
    : selectedDivision === 'signage'
      ? 'Signage'
      : 'Branding';
  const needs = SOLUTION_NEEDS
    .filter((need) => selectedNeeds.includes(need.id))
    .map((need) => need.label);
  const brief = [
    'Guided project brief',
    `Division: ${briefDivision}`,
    `Project scope: ${PROJECT_SCOPES.find((option) => option.id === scope)?.label ?? 'Not sure yet'}`,
    `Needs: ${needs.length > 0 ? needs.join(', ') : 'I would like help choosing'}`,
    `Shortlist: ${recommendations.length > 0 ? recommendations.map(({ title }) => title).join(', ') : 'No options selected yet'}`,
    'Please advise on suitable options, specifications, and next steps.',
  ].join('\n');
  const service = recommendations.length === 1 ? recommendations[0].service : 'Guided project brief';
  const params = new URLSearchParams({
    brand: selectedDivision,
    service,
    brief,
  });

  return `/book?${params.toString()}`;
}

export function SolutionFinder({
  initialDivision,
}: {
  initialDivision: 'branding' | 'signage' | null;
}) {
  const [step, setStep] = useState<Step>(1);
  const [division, setDivision] = useState<SolutionDivisionChoice>(initialDivision ?? 'both');
  const [selectedNeeds, setSelectedNeeds] = useState<SolutionNeed[]>([]);
  const [scope, setScope] = useState<ProjectScope>('undecided');
  const [selectedForCompare, setSelectedForCompare] = useState<SolutionNeed[]>([]);
  const [showAll, setShowAll] = useState(false);

  const availableNeeds = useMemo(
    () => SOLUTION_NEEDS.filter((need) => division === 'both' || need.division === division),
    [division],
  );
  const matchingRecommendations = useMemo(
    () => {
      const matches = SOLUTION_RECOMMENDATIONS.filter((recommendation) => (
        (division === 'both' || recommendation.division === division)
        && (selectedNeeds.length === 0 || selectedNeeds.includes(recommendation.id))
      ));
      if (division !== 'both' || selectedNeeds.length > 0) return matches;

      const brandingMatches = matches.filter(({ division: itemDivision }) => itemDivision === 'branding');
      const signageMatches = matches.filter(({ division: itemDivision }) => itemDivision === 'signage');
      const balancedMatches: SolutionRecommendation[] = [];
      for (let index = 0; index < Math.max(brandingMatches.length, signageMatches.length); index += 1) {
        if (brandingMatches[index]) balancedMatches.push(brandingMatches[index]);
        if (signageMatches[index]) balancedMatches.push(signageMatches[index]);
      }
      return balancedMatches;
    },
    [division, selectedNeeds],
  );
  const visibleRecommendations = showAll
    ? matchingRecommendations
    : matchingRecommendations.slice(0, selectedNeeds.length > 0 ? 3 : 4);
  const comparedRecommendations = selectedForCompare
    .map((id) => SOLUTION_RECOMMENDATIONS.find((recommendation) => recommendation.id === id))
    .filter((recommendation): recommendation is SolutionRecommendation => Boolean(recommendation));
  const quoteHref = getQuoteHref(division, selectedNeeds, scope, comparedRecommendations);
  const progress = step === 4 ? 3 : step;

  function chooseDivision(nextDivision: SolutionDivisionChoice) {
    setDivision(nextDivision);
    setSelectedNeeds((current) => current.filter((id) => (
      nextDivision === 'both'
      || SOLUTION_NEEDS.find((need) => need.id === id)?.division === nextDivision
    )));
    setSelectedForCompare([]);
    setShowAll(false);
  }

  function toggleNeed(id: SolutionNeed) {
    setSelectedNeeds((current) => {
      if (current.includes(id)) return current.filter((need) => need !== id);
      if (current.length >= 3) return current;
      return [...current, id];
    });
  }

  function toggleCompare(id: SolutionNeed) {
    setSelectedForCompare((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= 3) return current;
      return [...current, id];
    });
  }

  return (
    <section className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="gradient-orb gradient-orb-accent -right-[12vw] -top-[10vw] h-[40vw] w-[40vw] animate-pulse-soft" />
        <div className="gradient-orb gradient-orb-warm -bottom-[10vw] -left-[12vw] h-[32vw] w-[32vw] animate-float" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-content px-5 py-12 sm:px-6 sm:py-16">
        <header className="mx-auto mb-10 max-w-3xl text-center sm:mb-12">
          <p className="mb-3 text-mono-label text-[10px] uppercase tracking-[0.18em] text-[var(--accent-text)]">
            Touchline project guide
          </p>
          <h1 className="text-display text-4xl text-balance sm:text-5xl">
            Find a good place to <span className="accent-word">start.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            A few quick choices will narrow the options. You can compare a shortlist or ask our team to help you decide.
          </p>
        </header>

        <section className="mx-auto max-w-4xl rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]/90 p-5 shadow-xl backdrop-blur-md sm:p-8">
          <div className="mb-8 flex items-center justify-between gap-4">
            <p className="text-xs font-medium text-[var(--text-muted)]" aria-live="polite">
              {step === 4 ? 'Your starting points' : `Step ${progress} of 3`}
            </p>
            <div className="flex items-center gap-2" aria-label={`Step ${progress} of 3`}>
              {[1, 2, 3].map((number) => (
                <span
                  key={number}
                  className={`h-1.5 w-8 rounded-full sm:w-12 ${
                    number <= progress ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'
                  }`}
                />
              ))}
            </div>
          </div>

          {step === 1 && (
            <div>
              <h2 className="text-2xl font-semibold text-[var(--text)] sm:text-3xl">
                What are you planning?
              </h2>
              <p className="mt-2 text-sm text-[var(--text-muted)]">
                Choose a division, or keep it open if you’re unsure.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {DIVISION_OPTIONS.map((option) => {
                  const selected = division === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => chooseDivision(option.id)}
                      className={`min-h-28 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)] ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent)]/10'
                          : 'border-[var(--border)] bg-[var(--bg)]/50 hover:border-[var(--accent)]/50'
                      }`}
                    >
                      <span className="mb-3 block h-2 w-8 rounded-full" style={{ backgroundColor: option.color }} />
                      <span className="block text-sm font-semibold text-[var(--text)]">{option.label}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-[var(--text-muted)]">{option.description}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-2xl font-semibold text-[var(--text)] sm:text-3xl">
                What do you need help with?
              </h2>
              <p className="mt-2 text-sm text-[var(--text-muted)]">
                Choose up to three. Leave them all clear to browse general starting points.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {availableNeeds.map((need) => {
                  const selected = selectedNeeds.includes(need.id);
                  return (
                    <button
                      key={need.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleNeed(need.id)}
                      className={`min-h-20 rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)] ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent)]/10'
                          : 'border-[var(--border)] bg-[var(--bg)]/50 hover:border-[var(--accent)]/50'
                      }`}
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span>
                          <span className="block text-sm font-semibold text-[var(--text)]">{need.label}</span>
                          <span className="mt-1 block text-xs leading-relaxed text-[var(--text-muted)]">{need.description}</span>
                        </span>
                        <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs ${
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'border-[var(--border)] text-transparent'
                        }`} aria-hidden="true">
                          ✓
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-4 min-h-5 text-xs text-[var(--text-muted)]" aria-live="polite">
                {selectedNeeds.length}/3 selected
                {selectedNeeds.length === 3 ? ' — remove one before adding another.' : ''}
              </p>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-2xl font-semibold text-[var(--text)] sm:text-3xl">
                What’s the project scope?
              </h2>
              <p className="mt-2 text-sm text-[var(--text-muted)]">
                This is optional context, not a commitment. We’ll use it to shape the brief.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {PROJECT_SCOPES.map((option) => {
                  const selected = scope === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setScope(option.id)}
                      className={`min-h-20 rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)] ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent)]/10'
                          : 'border-[var(--border)] bg-[var(--bg)]/50 hover:border-[var(--accent)]/50'
                      }`}
                    >
                      <span className="block text-sm font-semibold text-[var(--text)]">{option.label}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-[var(--text-muted)]">{option.description}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold text-[var(--text)] sm:text-3xl">
                    Starting points for your project
                  </h2>
                  <p className="mt-2 text-sm text-[var(--text-muted)]">
                    {selectedNeeds.length > 0
                      ? `Matched to: ${SOLUTION_NEEDS.filter((need) => selectedNeeds.includes(need.id)).map((need) => need.label).join(', ')}`
                      : `Showing broad options. ${SCOPE_NOTES[scope]}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDivision(initialDivision ?? 'both');
                    setSelectedNeeds([]);
                    setScope('undecided');
                    setStep(1);
                    setSelectedForCompare([]);
                    setShowAll(false);
                  }}
                  className="min-h-11 rounded-lg px-3 text-sm font-medium text-[var(--text-muted)] underline-offset-4 hover:text-[var(--text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)]"
                >
                  Start over
                </button>
              </div>

              {comparedRecommendations.length > 0 && (
                <p className="mt-4 rounded-lg bg-[var(--bg)] px-4 py-3 text-sm text-[var(--text-muted)]">
                  Shortlist: <span className="font-medium text-[var(--text)]">{comparedRecommendations.map(({ title }) => title).join(' · ')}</span>
                </p>
              )}

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {visibleRecommendations.map((recommendation) => {
                  const selected = selectedForCompare.includes(recommendation.id);
                  const isScopeRelevant = scope === 'multi-site' || scope === 'event-tender';
                  return (
                    <article
                      key={recommendation.id}
                      className={`overflow-hidden rounded-2xl border bg-[var(--bg)]/50 ${
                        selected ? 'border-[var(--accent)] shadow-lg shadow-[var(--accent)]/10' : 'border-[var(--border)]'
                      }`}
                    >
                      <div className="relative aspect-[16/9] bg-[var(--surface)]">
                        <Image
                          src={recommendation.image}
                          alt=""
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                          className="object-contain p-4"
                        />
                      </div>
                      <div className="p-5">
                        <p className="text-mono-label text-[9px] uppercase tracking-[0.14em] text-[var(--accent-text)]">
                          {recommendation.division === 'branding' ? 'Branding & merchandise' : 'Signage & graphics'}
                        </p>
                        <h3 className="mt-2 text-lg font-semibold text-[var(--text)]">{recommendation.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{recommendation.description}</p>
                        <dl className="mt-4 space-y-3 border-t border-[var(--border)] pt-4 text-xs leading-relaxed">
                          <div>
                            <dt className="font-semibold text-[var(--text)]">Could suit</dt>
                            <dd className="mt-0.5 text-[var(--text-muted)]">{recommendation.bestFor}</dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-[var(--text)]">We’ll confirm</dt>
                            <dd className="mt-0.5 text-[var(--text-muted)]">{recommendation.confirm}</dd>
                          </div>
                          {isScopeRelevant && (
                            <div>
                              <dt className="font-semibold text-[var(--text)]">Scope note</dt>
                              <dd className="mt-0.5 text-[var(--text-muted)]">{SCOPE_NOTES[scope]}</dd>
                            </div>
                          )}
                        </dl>
                        <div className="mt-5 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            aria-pressed={selected}
                            onClick={() => toggleCompare(recommendation.id)}
                            disabled={!selected && selectedForCompare.length >= 3}
                            className={`inline-flex min-h-11 items-center rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)] disabled:cursor-not-allowed disabled:opacity-60 ${
                              selected
                                ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text)]'
                                : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]'
                            }`}
                          >
                            {selected ? 'Added to shortlist' : 'Add to compare'}
                          </button>
                          <Link
                            href={`/portfolio?brand=${recommendation.division}`}
                            className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-medium text-[var(--text-muted)] underline-offset-4 hover:text-[var(--text)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)]"
                          >
                            View examples
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {matchingRecommendations.length > visibleRecommendations.length && (
                <button
                  type="button"
                  onClick={() => setShowAll((current) => !current)}
                  className="mt-5 min-h-11 rounded-lg px-3 text-sm font-semibold text-[var(--accent-text)] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)]"
                >
                  {showAll ? 'Show fewer options' : `Show all ${matchingRecommendations.length} options`}
                </button>
              )}

              {comparedRecommendations.length > 1 && (
                <section aria-labelledby="compare-heading" className="mt-10 border-t border-[var(--border)] pt-8">
                  <h3 id="compare-heading" className="text-xl font-semibold text-[var(--text)]">Compare your shortlist</h3>
                  <p className="mt-2 text-sm text-[var(--text-muted)]">Review the same details for each option. Remove one any time using its card above.</p>
                  <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {comparedRecommendations.map((recommendation) => (
                      <article key={recommendation.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)]/50 p-4">
                        <h4 className="font-semibold text-[var(--text)]">{recommendation.title}</h4>
                        <dl className="mt-3 space-y-3 text-xs leading-relaxed">
                          <div>
                            <dt className="font-semibold text-[var(--text)]">Best suited to</dt>
                            <dd className="mt-0.5 text-[var(--text-muted)]">{recommendation.bestFor}</dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-[var(--text)]">Details to confirm</dt>
                            <dd className="mt-0.5 text-[var(--text-muted)]">{recommendation.confirm}</dd>
                          </div>
                        </dl>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              <div className="mt-8 flex flex-col gap-3 border-t border-[var(--border)] pt-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-xl text-xs leading-relaxed text-[var(--text-muted)]">
                  These are starting points, not a final specification. The team will confirm the right fit with you.
                </p>
                <Link
                  href={quoteHref}
                  className="btn-primary inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold"
                >
                  {comparedRecommendations.length > 0 ? 'Send this shortlist' : 'Ask us to help decide'}
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          )}

          {step !== 4 && (
            <div className="mt-8 flex items-center justify-between border-t border-[var(--border)] pt-5">
              <button
                type="button"
                onClick={() => setStep((current) => (current - 1) as Step)}
                disabled={step === 1}
                aria-hidden={step === 1}
                className="min-h-11 rounded-lg px-3 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)] disabled:pointer-events-none disabled:opacity-0"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => {
                  if (step === 3) {
                    trackHciEvent({ name: 'solution_finder_completed', division });
                  }
                  setStep((current) => (current + 1) as Step);
                }}
                className="btn-primary inline-flex min-h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold"
              >
                {step === 3 ? 'See matching ideas' : 'Continue'}
                <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
        </section>

        <p className="mx-auto mt-6 max-w-4xl text-center text-xs text-[var(--text-muted)]">
          Prefer to browse?{' '}
          <Link href="/services" className="font-semibold text-[var(--accent-text)] underline-offset-4 hover:underline">
            Explore all services
          </Link>
          {' '}or{' '}
          <Link href="/book" className="font-semibold text-[var(--accent-text)] underline-offset-4 hover:underline">
            go straight to a quote
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
