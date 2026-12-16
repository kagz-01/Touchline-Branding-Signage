'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { useEffect, useRef, useState } from 'react';
import type { Session } from 'next-auth';
import type { BrandId } from '@/lib/brand';
import { ThemeToggle } from '@/components/ThemeToggle';
import AccountIcon from './AccountIcon';

const NAV = [
  {
    id: 'overview',
    label: 'My Account',
    href: '/account',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    id: 'requests',
    label: 'Requests',
    href: '/client-dashboard/requests',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14,2 14,8 20,8" />
        <line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10,9 9,9 8,9" />
      </svg>
    ),
  },
  {
    id: 'documents',
    label: 'Documents',
    href: '/client-dashboard/documents',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
      </svg>
    ),
  },
  {
    id: 'projects',
    label: 'Projects',
    href: '/client-dashboard/projects',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <polyline points="22,12 18,12 15,21 9,3 6,12 2,12" />
      </svg>
    ),
  },
  {
    id: 'messages',
    label: 'Messages',
    href: '/client-dashboard/messages',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      </svg>
    ),
  },
  {
    id: 'support',
    label: 'Support',
    href: '/client-dashboard/support',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
  },
  {
    id: 'profile',
    label: 'Profile settings',
    href: '/account/profile',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
        <circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0114 0" />
      </svg>
    ),
  },
];

type NavItem = (typeof NAV)[number];

const NAV_GROUPS = [
  { id: 'work', label: 'Work', icon: 'project', items: [NAV[1], NAV[2], NAV[3], NAV[4]] },
  { id: 'account', label: 'Account & help', icon: 'profile', items: [NAV[5], NAV[6]] },
] as const;

function navHref(href: string, division: BrandId) {
  return `${href}${href.includes('?') ? '&' : '?'}division=${division}`;
}

function isNavActive(pathname: string | null, item: NavItem) {
  return item.href === '/account'
    ? pathname === '/account'
    : Boolean(pathname?.startsWith(item.href));
}

function NavLink({
  item,
  division,
  collapsed,
}: {
  item: NavItem;
  division: BrandId;
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  const isActive = isNavActive(pathname, item);

  return (
    <Link
      href={navHref(item.href, division)}
      className={`group flex min-h-11 items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-focus)] ${
        isActive
          ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-sm'
          : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)]'
      } ${collapsed ? 'justify-center' : ''}`}
      aria-current={isActive ? 'page' : undefined}
      aria-label={collapsed ? item.label : undefined}
      title={collapsed ? item.label : undefined}
    >
      <span className={`flex-shrink-0 ${isActive ? 'text-[var(--accent-ink)]' : 'text-[var(--text-muted)] group-hover:text-[var(--accent-text)]'} transition-colors`}>
        {item.icon}
      </span>
      {!collapsed && <span>{item.label}</span>}
    </Link>
  );
}

export default function ClientDashboardShell({
  children,
  session,
  returnHref = '/',
  division = 'hub',
}: {
  children: React.ReactNode;
  session: Session;
  returnHref?: string;
  division?: BrandId;
}) {
  const user = session.user;
  const pathname = usePathname();
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ work: true, account: false });

  useEffect(() => {
    setDesktopCollapsed(localStorage.getItem('touchline-account-sidebar-collapsed') === 'true');
  }, []);

  useEffect(() => {
    const activeGroup = NAV_GROUPS.find((group) => group.items.some((item) => isNavActive(pathname, item)));
    if (activeGroup) {
      setOpenGroups(Object.fromEntries(NAV_GROUPS.map((group) => [group.id, group.id === activeGroup.id])));
    }
  }, [pathname]);

  const toggleDesktopSidebar = () => {
    setDesktopCollapsed((current) => {
      const next = !current;
      localStorage.setItem('touchline-account-sidebar-collapsed', String(next));
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] flex">
      {/* ── Sidebar (desktop) ─────────────────── */}
      <aside className={`hidden md:flex flex-col shrink-0 border-r border-[var(--border)] bg-[var(--bg-soft)] sticky top-0 h-screen overflow-y-auto transition-[width] duration-200 ${desktopCollapsed ? 'w-[76px]' : 'w-64'}`}>
        <div className={`flex items-center gap-2 border-b border-[var(--border)] ${desktopCollapsed ? 'flex-col px-2 py-3' : 'justify-between px-5 py-5'}`}>
          <button
            type="button"
            onClick={toggleDesktopSidebar}
            aria-label={desktopCollapsed ? 'Expand navigation' : 'Collapse navigation'}
            aria-expanded={!desktopCollapsed}
            aria-controls="customer-dashboard-navigation"
            title={desktopCollapsed ? 'Expand navigation' : 'Collapse navigation'}
            className="grid min-h-11 min-w-11 place-items-center rounded-xl border border-[var(--border)] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-focus)]"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
              {desktopCollapsed ? <path d="m9 18 6-6-6-6M4 4v16" /> : <path d="m15 18-6-6 6-6M20 4v16" />}
            </svg>
          </button>
          <ThemeToggle />
        </div>

        <nav id="customer-dashboard-navigation" className="flex-1 px-3 py-4 space-y-2" aria-label="Client dashboard">
          <NavLink item={NAV[0]} division={division} collapsed={desktopCollapsed} />
          {desktopCollapsed ? (
            NAV_GROUPS.flatMap((group) => group.items).map((item) => (
              <NavLink key={item.id} item={item} division={division} collapsed />
            ))
          ) : (
            NAV_GROUPS.map((group) => {
              const isOpen = Boolean(openGroups[group.id]);
              const hasActiveItem = group.items.some((item) => isNavActive(pathname, item));
              return (
                <section key={group.id} className="border-t border-[var(--border)] pt-2">
                  <button
                    type="button"
                    onClick={() => setOpenGroups((current) => ({
                      work: group.id === 'work' && !current[group.id],
                      account: group.id === 'account' && !current[group.id],
                    }))}
                    aria-expanded={isOpen}
                    aria-controls={`customer-dashboard-${group.id}`}
                    className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-focus)] ${
                      hasActiveItem ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]'
                    }`}
                  >
                    <AccountIcon name={group.icon} className="h-5 w-5 shrink-0" />
                    <span className="flex-1">{group.label}</span>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-90' : ''}`} aria-hidden="true">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                  <div
                    id={`customer-dashboard-${group.id}`}
                    hidden={!isOpen}
                    className="ml-5 mt-1 space-y-1 border-l border-[var(--border)] pl-3"
                  >
                    {group.items.map((item) => (
                      <NavLink key={item.id} item={item} division={division} />
                    ))}
                  </div>
                </section>
              );
            })
          )}
        </nav>

        {/* User card */}
        <div className={`border-t border-[var(--border)] ${desktopCollapsed ? 'flex flex-col items-center gap-1 p-2' : 'p-3'}`}>
          <div className={`flex items-center gap-3 rounded-xl py-2 ${desktopCollapsed ? 'justify-center px-0' : 'px-2'}`}>
            {user?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.image} alt={user.name ?? ''} className="w-9 h-9 rounded-full border-2 border-[var(--accent)]" />
            ) : (
              <span className="w-9 h-9 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-bold flex items-center justify-center">
                {(user?.name ?? 'U')[0].toUpperCase()}
              </span>
            )}
            {!desktopCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[var(--text)] truncate">{user?.name}</p>
                <p className="text-xs text-[var(--text-muted)] truncate">{user?.email}</p>
              </div>
            )}
          </div>
          <Link
            href={returnHref}
            aria-label="Back to Touchline"
            title={desktopCollapsed ? 'Back to Touchline' : undefined}
            className={`flex min-h-11 items-center rounded-lg text-xs text-[var(--text-muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--text)] ${desktopCollapsed ? 'w-11 justify-center' : 'mt-1 w-full gap-2 px-2'}`}
          >
            <AccountIcon name="home" className="h-5 w-5" />
            {!desktopCollapsed && 'Back to Touchline'}
          </Link>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: returnHref })}
            aria-label="Sign out"
            title={desktopCollapsed ? 'Sign out' : undefined}
            className={`flex min-h-11 items-center rounded-lg text-xs text-[var(--text-muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--text)] ${desktopCollapsed ? 'w-11 justify-center' : 'w-full gap-2 px-2 text-left'}`}
          >
            <AccountIcon name="signout" className="h-5 w-5" />
            {!desktopCollapsed && 'Sign out'}
          </button>
        </div>
      </aside>

      {/* ── Main content ──────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[var(--bg-soft)] border-b border-[var(--border)]">
          <span className="text-sm font-semibold text-[var(--text)]">
            {NAV.find((item) => isNavActive(pathname, item))?.label ?? 'My Account'}
          </span>
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 pb-28 md:p-8 md:pb-10">
          {children}
        </main>

        {/* Mobile bottom nav */}
        <nav aria-label="Primary account navigation" className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border)] pb-safe"
          style={{ background: 'color-mix(in srgb, var(--bg-soft) 92%, transparent)', backdropFilter: 'blur(20px)' }}>
          <div className="grid grid-cols-5">
            {NAV.filter((item) => ['overview', 'requests', 'documents', 'messages'].includes(item.id)).map((item) => (
              <MobileNavItem key={item.id} item={item} division={division} />
            ))}
            <MobileMoreItem division={division} returnHref={returnHref} />
          </div>
        </nav>
      </div>
    </div>
  );
}

function MobileNavItem({ item, division }: { item: NavItem; division: BrandId }) {
  const pathname = usePathname();
  const isActive = isNavActive(pathname, item);

  return (
    <Link
      href={navHref(item.href, division)}
      className={`relative flex min-h-14 flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium uppercase tracking-wide transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent-focus)] ${
        isActive ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
      }`}
      aria-current={isActive ? 'page' : undefined}
    >
      {isActive && (
        <span className="absolute inset-x-2 top-1 h-8 rounded-full"
          style={{ background: 'color-mix(in srgb, var(--accent) 12%, transparent)' }} />
      )}
      <span className="relative z-10">{item.icon}</span>
      <span className="relative z-10">{item.label}</span>
    </Link>
  );
}

function MobileMoreItem({ division, returnHref }: { division: BrandId; returnHref: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const moreItems = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !['overview', 'requests', 'documents', 'messages'].includes(item.id)),
  })).filter((group) => group.items.length > 0);
  const isActive = moreItems.some((group) => group.items.some((item) => isNavActive(pathname, item)));
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const morePanelRef = useRef<HTMLDivElement>(null);
  const moreRootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    morePanelRef.current?.querySelector<HTMLElement>('a, button')?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        moreButtonRef.current?.focus();
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !moreRootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [open]);

  return (
    <div ref={moreRootRef} className="relative">
      <div
        ref={morePanelRef}
        id="mobile-account-more"
        hidden={!open}
        role="region"
        aria-label="More account navigation"
        className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] right-2 z-50 max-h-[min(70vh,32rem)] w-[min(20rem,calc(100vw-1rem))] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-xl md:hidden"
      >
        <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">More</p>
        {moreItems.map((group) => (
          <section key={group.id} className="border-t border-[var(--border)] py-2">
            <h2 className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">{group.label}</h2>
            {group.items.map((item) => {
              const active = isNavActive(pathname, item);
              return (
                <Link
                  key={item.id}
                  href={navHref(item.href, division)}
                  onClick={() => setOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
                    active ? 'bg-[var(--accent)]/10 text-[var(--accent-text)]' : 'text-[var(--text)] hover:bg-[var(--bg-soft)]'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </section>
        ))}
        <div className="border-t border-[var(--border)] pt-2">
          <Link
            href={returnHref}
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--bg-soft)] hover:text-[var(--text)]"
          >
            <AccountIcon name="home" className="h-5 w-5" />
            Back to Touchline
          </Link>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: returnHref })}
            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--bg-soft)] hover:text-[var(--text)]"
          >
            <AccountIcon name="signout" className="h-5 w-5" />
            Sign out
          </button>
        </div>
      </div>
      <button
        ref={moreButtonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-account-more"
        aria-label={open ? 'Close more account links' : 'Open more account links'}
        onClick={() => setOpen((current) => !current)}
        className={`relative flex min-h-14 w-full flex-col items-center justify-center gap-1 py-2 text-[10px] font-medium uppercase tracking-wide transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent-focus)] ${
          isActive || open ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'
        }`}
      >
        {(isActive || open) && (
          <span className="absolute inset-x-2 top-1 h-8 rounded-full"
            style={{ background: 'color-mix(in srgb, var(--accent) 12%, transparent)' }} />
        )}
        <span className="relative z-10"><AccountIcon name="menu" /></span>
        <span className="relative z-10">More</span>
      </button>
    </div>
  );
}

