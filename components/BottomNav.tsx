'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { BrandConfig } from '@/config/brands';

const HomeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true">
    <path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
    <path d="M9 21v-9h6v9" />
  </svg>
);

const ServicesIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true">
    <path d="M4 7h16M4 12h10M4 17h7" />
    <circle cx="18" cy="12" r="2" />
    <circle cx="15" cy="17" r="2" />
  </svg>
);

const WorkIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="8.5" cy="9" r="1.5" />
    <path d="m21 15-5-5L5 20" />
  </svg>
);

const QuoteIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    <path d="M9 10h6M9 14h4" />
  </svg>
);

export function BottomNav({ brand }: { brand: BrandConfig | null }) {
  const pathname = usePathname();

  if (
    pathname?.startsWith('/admin')
    || pathname?.startsWith('/client-dashboard')
    || pathname?.startsWith('/account')
  ) return null;

  const isBranding = brand?.id === 'branding' || pathname?.startsWith('/branding');
  const isSignage = brand?.id === 'signage' || pathname?.startsWith('/signage');
  const isHub = !isBranding && !isSignage;
  const homeHref = isBranding ? '/branding' : isSignage ? '/signage' : '/';
  const brandQuery = brand ? `?brand=${brand.id}` : '';
  const servicesHref = isHub ? '/#the-two-pillars' : `/services${brandQuery}`;
  const workHref = isHub ? '/#hub-work' : `/portfolio${brandQuery}`;
  const quoteHref = isHub ? '/#fast-quote' : `/book${brandQuery}`;

  const items = [
    {
      href: homeHref,
      label: isHub ? 'Hub' : 'Home',
      Icon: HomeIcon,
      active: pathname === homeHref || (pathname === '/' && Boolean(brand)),
    },
    {
      href: servicesHref,
      label: 'Services',
      Icon: ServicesIcon,
      active: pathname?.startsWith('/services'),
    },
    {
      href: workHref,
      label: 'Work',
      Icon: WorkIcon,
      active: pathname?.startsWith('/portfolio'),
    },
    {
      href: quoteHref,
      label: 'Quote',
      Icon: QuoteIcon,
      active: pathname?.startsWith('/book'),
    },
  ];

  return (
    <nav
      aria-label="Primary mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border)] select-none"
      style={{
        background: 'color-mix(in srgb, var(--surface) 90%, transparent)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
      }}
    >
      <div
        className="flex w-full flex-row items-stretch justify-around h-14"
        style={{
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          minHeight: '3.5rem',
        }}
      >
        {items.map(({ href, label, active, Icon }) => (
          <Link
            key={label}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[10px] font-mono uppercase tracking-wider transition-all duration-150 active:scale-95 ${
              active ? 'font-bold text-[var(--accent-text)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            <span className={`relative flex items-center justify-center rounded-full px-3 py-1 transition-colors ${active ? 'bg-[var(--accent)]/15' : ''}`}>
              <Icon />
            </span>
            <span className="truncate text-[9px] font-semibold">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
