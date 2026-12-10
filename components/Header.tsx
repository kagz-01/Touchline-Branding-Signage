import Link from 'next/link';
import { headers } from 'next/headers';
import type { BrandConfig } from '@/config/brands';
import { getCrossBrandUrl } from '@/lib/brand';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { SpecialismNav } from './SpecialismNav';
import { HeaderAuthButton } from './HeaderAuthButton';
import { MobileNavigation } from './MobileNavigation';

function resolveBrandFromHost(host: string): 'branding' | 'signage' | 'hub' {
  if (!host) return 'hub';
  const h = host.toLowerCase();
  if (h.startsWith('branding.')) return 'branding';
  if (h.startsWith('signage.')) return 'signage';
  return 'hub';
}

export async function Header({ brand }: { brand: BrandConfig | null }) {
  const headersList = await headers();
  const host = headersList.get('x-forwarded-host') || headersList.get('host') || '';
  const hostBrand = resolveBrandFromHost(host);
  const effectiveBrand = brand || (hostBrand !== 'hub' ? hostBrand : null);

  /* ── 1. HUB HEADER (Unified Entry Point) ────────────────────── */
  if (!effectiveBrand) {
    const brandingUrl = getCrossBrandUrl('branding', host);
    const signageUrl  = getCrossBrandUrl('signage',  host);
    const awardsUrl   = 'https://awards.touchlineltd.co.ke';

    return (
      <header className="glass-nav sticky top-0 z-50 transition-all duration-300">
        <div className="max-w-content mx-auto px-4 sm:px-6 py-2.5 sm:py-3">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" data-brand="hub" className="group flex shrink-0 items-center">
              <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 shadow-sm transition-all duration-300 group-hover:border-[var(--accent)]/50">
                <Logo brand="hub" className="h-6 w-auto sm:h-7 md:h-8" />
              </div>
            </Link>

            <nav className="hidden items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/80 p-1 shadow-sm backdrop-blur-md lg:flex">
              <Link href="/" className="flex items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-3.5 py-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent-text)]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]" />
                Hub
              </Link>
              <span className="mx-0.5 h-3.5 w-px bg-[var(--border)]" />
              <a href={brandingUrl} className="flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] transition-all hover:bg-[var(--bg-soft)] hover:text-[var(--branding-text)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#c8960c]" />
                Branding
              </a>
              <a href={signageUrl} className="flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] transition-all hover:bg-[var(--bg-soft)] hover:text-[var(--signage-text)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0070f3]" />
                Signage
              </a>
              <a href="https://touchgiftshop.co.ke" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] transition-all hover:bg-[var(--bg-soft)] hover:text-[var(--text)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#9B1B5A]" />
                Gift Shop ↗
              </a>
              <a href={awardsUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] transition-all hover:bg-[var(--bg-soft)] hover:text-[var(--text)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#9B2345]" />
                Awards ↗
              </a>
            </nav>

            <div className="hidden items-center gap-3 lg:flex">
              <ThemeToggle />
              <span className="h-4 w-px bg-[var(--border)]" />
              <HeaderAuthButton brandId="hub" />
              <Link href="/find-solution" className="rounded-xl px-2 py-2 text-xs font-semibold text-[var(--text-muted)] transition-colors hover:text-[var(--text)]">
                Help me choose
              </Link>
              <Link href="/book" className="btn-primary rounded-xl px-4 py-2 text-xs font-semibold shadow-sm transition-all hover:shadow">
                Get a Quote <span>→</span>
              </Link>
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              <ThemeToggle />
              <HeaderAuthButton mobile brandId="hub" />
            </div>
          </div>

          <div className="mt-2 lg:hidden">
            <MobileNavigation
              currentBrandId="hub"
              hubUrl={getCrossBrandUrl('hub', host)}
              brandingUrl={brandingUrl}
              signageUrl={signageUrl}
              giftshopUrl="https://touchgiftshop.co.ke"
              awardsUrl={awardsUrl}
            />
          </div>
        </div>
      </header>
    );
  }

  /* ── 2. SPECIALISM HEADER (Branding / Signage) ───────────────── */
  const brandId       = typeof effectiveBrand === 'string' ? effectiveBrand : effectiveBrand.id;
  const isBranding    = brandId === 'branding';
  const hubHref       = getCrossBrandUrl('hub', host);

  return (
    <header className="glass-nav sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-content mx-auto px-4 sm:px-6 py-2.5 sm:py-3">
        <div className="flex items-center justify-between gap-3">
          <Link href={isBranding ? '/branding' : '/signage'} className="group flex shrink-0 items-center">
            <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 shadow-sm transition-all duration-300 group-hover:border-[var(--accent)]/50">
              <Logo brand={brandId} className="h-6 w-auto sm:h-7 md:h-8" />
            </div>
          </Link>

          <SpecialismNav
            brandId={brandId}
            hubHref={hubHref}
          />

          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <HeaderAuthButton mobile brandId={brandId} />
          </div>
        </div>

        <div className="mt-2 lg:hidden">
          <MobileNavigation
            currentBrandId={brandId}
            hubUrl={hubHref}
            brandingUrl={getCrossBrandUrl('branding', host)}
            signageUrl={getCrossBrandUrl('signage', host)}
            giftshopUrl="https://touchgiftshop.co.ke"
            awardsUrl="https://awards.touchlineltd.co.ke"
          />
        </div>
      </div>
    </header>
  );
}
