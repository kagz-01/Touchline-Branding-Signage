'use client';

interface MobileNavigationProps {
  currentBrandId?: string;
  brandingUrl: string;
  signageUrl: string;
  giftshopUrl: string;
  awardsUrl: string;
  hubUrl: string;
}

export function MobileNavigation({
  currentBrandId = 'hub',
  brandingUrl,
  signageUrl,
  giftshopUrl,
  awardsUrl,
  hubUrl,
}: MobileNavigationProps) {
  const platforms = [
    { id: 'hub', label: 'Touchline Hub', description: 'Explore the Touchline family.', href: hubUrl, color: '#c8960c' },
    { id: 'branding', label: 'Touchline Branding', description: 'Merchandise, apparel and promotional products.', href: brandingUrl, color: '#c8960c' },
    { id: 'signage', label: 'Touchline Signage', description: 'Sign design, fabrication and installation.', href: signageUrl, color: '#0070f3' },
    { id: 'giftshop', label: 'TouchGiftShop', description: 'Curated corporate and personal gifting.', href: giftshopUrl, color: '#9B1B5A', external: true },
    { id: 'awards', label: 'Touchline Awards', description: 'Trophies, plaques and recognition pieces.', href: awardsUrl, color: '#9B2345', external: true },
  ];
  const currentPlatform = platforms.find(({ id }) => id === currentBrandId) ?? platforms[0];
  const availablePlatforms = currentBrandId === 'hub'
    ? platforms
    : platforms.filter(({ id }) => id === 'hub' || id === currentBrandId);

  return (
    <details
      className="group relative w-full lg:hidden"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.currentTarget.open = false;
          event.currentTarget.querySelector('summary')?.focus();
        }
      }}
    >
      <summary
        aria-label={`Switch platform. Current platform: ${currentPlatform.label}`}
        className="flex min-h-11 cursor-pointer list-none items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm text-[var(--text)] transition-colors hover:border-[var(--accent)] [&::-webkit-details-marker]:hidden"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 text-[var(--text-muted)]">You’re in</span>
          <span className="truncate font-semibold">{currentPlatform.label.replace('Touchline ', '')}</span>
        </span>
        <svg
          className="h-4 w-4 shrink-0 text-[var(--accent-text)] transition-transform group-open:rotate-180"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>

      <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-[70] max-h-[min(70dvh,28rem)] overflow-y-auto overscroll-contain rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-2xl">
        {availablePlatforms.map((platform) => {
          const isCurrent = platform.id === currentBrandId;
          const linkClass = `flex min-h-14 items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-[var(--bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)] ${
            isCurrent ? 'bg-[var(--bg)]' : ''
          }`;
          const content = (
            <>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[var(--text)]">{platform.label}</span>
                <span className="mt-0.5 block text-xs text-[var(--text-muted)]">{platform.description}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                {isCurrent && <span className="text-[10px] text-[var(--text-muted)]">Current</span>}
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: platform.color }} />
              </span>
            </>
          );

          return (
            <a
              key={platform.id}
              href={platform.href}
              aria-current={isCurrent ? 'page' : undefined}
              target={'external' in platform && platform.external ? '_blank' : undefined}
              rel={'external' in platform && platform.external ? 'noopener noreferrer' : undefined}
              className={linkClass}
            >
              {content}
            </a>
          );
        })}
        <a
          href={currentBrandId === 'branding' || currentBrandId === 'signage'
            ? `/find-solution?brand=${currentBrandId}`
            : '/find-solution'}
          className="mt-1 flex min-h-12 items-center rounded-xl border-t border-[var(--border)] px-3 text-sm font-semibold text-[var(--accent-text)] transition-colors hover:bg-[var(--bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)]"
        >
          Help me choose <span className="ml-auto" aria-hidden="true">→</span>
        </a>
      </div>
    </details>
  );
}
