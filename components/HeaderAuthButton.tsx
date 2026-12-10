'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';

export function HeaderAuthButton({
  mobile = false,
  brandId = 'hub',
}: {
  mobile?: boolean;
  brandId?: 'hub' | 'branding' | 'signage';
}) {
  const { data: session, status } = useSession();
  const accountHref = `/account?division=${brandId}`;
  const signInHref = `/account/login?division=${brandId}`;

  if (status === 'loading') {
    return (
      mobile ? (
        <div
          role="status"
          aria-label="Checking account status"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 shrink-0" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M5 21a7 7 0 0 1 14 0" strokeLinecap="round" />
          </svg>
        </div>
      ) : (
        <div className="h-8 w-20 animate-pulse rounded-lg bg-[var(--surface)] opacity-40" />
      )
    );
  }

  if (session) {
    return (
      <div className="flex items-center gap-2">
        {!mobile && (
          <Link
            href={accountHref}
            className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--accent-text)] transition-colors"
          >
            My Account
          </Link>
        )}
        {/* Avatar + dropdown trigger */}
        <Link
          href={accountHref}
          className={`group flex items-center ${mobile ? 'h-11 w-11 justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]' : 'gap-2'}`}
          aria-label="Open client dashboard"
        >
          {session.user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={session.user.image}
              alt={session.user.name ?? 'User'}
              className={`${mobile ? 'h-8 w-8' : 'h-7 w-7'} rounded-full border-2 border-[var(--accent)] transition-transform group-hover:scale-105`}
            />
          ) : (
            <span className={`${mobile ? 'h-8 w-8' : 'h-7 w-7'} flex items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-[var(--accent-ink)]`}>
              {(session.user?.name ?? 'U')[0].toUpperCase()}
            </span>
          )}
        </Link>
        {!mobile && (
          <button
            onClick={() => signOut({ callbackUrl: brandId === 'hub' ? '/' : `/${brandId}` })}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
          >
            Sign out
          </button>
        )}
      </div>
    );
  }

  return (
    <Link
      href={signInHref}
      aria-label={mobile ? 'Sign in to your Touchline account' : undefined}
      title={mobile ? 'Sign in to your Touchline account' : undefined}
      className={`${mobile ? 'flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)]' : 'text-xs py-2 px-4 btn-primary'} font-semibold`}
    >
      {mobile ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 shrink-0" aria-hidden="true">
          <circle cx="12" cy="8" r="4" />
          <path d="M5 21a7 7 0 0 1 14 0" strokeLinecap="round" />
        </svg>
      ) : 'Sign in'}
    </Link>
  );
}

