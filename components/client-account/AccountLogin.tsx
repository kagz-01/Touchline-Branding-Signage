'use client';

import { useEffect, useState } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import type { BrandId } from '@/lib/brand';
import Link from 'next/link';

const divisionNames: Record<BrandId, string> = {
  hub: 'Touchline',
  branding: 'Touchline Branding',
  signage: 'Touchline Signage',
};

export default function AccountLogin({
  division,
  backHref,
  googleEnabled,
  authError,
}: {
  division: BrandId;
  backHref: string;
  googleEnabled: boolean;
  authError?: string;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (session) router.replace(`/account?division=${division}`);
  }, [division, router, session]);

  const errorMessage = formError ?? (authError
    ? 'We could not complete sign-in. Please try again or contact Touchline for help.'
    : null);

  async function handleGoogleSignIn() {
    setFormError(null);
    setSubmitting(true);
    try {
      await signIn('google', {
        callbackUrl: `${window.location.origin}/account?division=${division}`,
      });
    } catch {
      setFormError('Google sign-in is temporarily unavailable. Please try email sign-in or try again later.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePasswordSignIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const result = await signIn('client-password', {
        email,
        password,
        redirect: false,
        callbackUrl: `${window.location.origin}/account?division=${division}`,
      });
      if (result?.error) {
        setFormError('We could not sign you in. Check your email and password, and verify your email address.');
        return;
      }
      router.replace(result?.url ?? `/account?division=${division}`);
      router.refresh();
    } catch {
      setFormError('Sign-in is temporarily unavailable. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (status === 'loading' || session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--bg)]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 shadow-sm sm:p-9">
          <a href={backHref} className="text-xs font-mono uppercase tracking-widest text-[var(--accent-text)] hover:underline">
            ← Back to {divisionNames[division]}
          </a>
          <div className="mt-8">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[var(--accent-text)]">Your Touchline account</p>
            <h1 className="mt-2 text-3xl font-bold text-[var(--text)]">Sign in</h1>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              Access your quotations, requests, documents and project updates.
            </p>
          </div>

          {errorMessage && (
            <p role="alert" className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
              {errorMessage}
            </p>
          )}

          <form onSubmit={handlePasswordSignIn} className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-[var(--text)]">
              Email address
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent-focus)] focus:ring-2 focus:ring-[var(--accent-focus)]/20"
              />
            </label>
            <label className="block text-sm font-medium text-[var(--text)]">
              Password
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent-focus)] focus:ring-2 focus:ring-[var(--accent-focus)]/20"
              />
            </label>
            <div className="flex items-center justify-between gap-3 text-xs">
              <Link href={`/account/forgot-password?division=${division}`} className="font-semibold text-[var(--accent-text)] hover:underline">
                Forgot password?
              </Link>
              <Link href={`/account/register?division=${division}`} className="font-semibold text-[var(--accent-text)] hover:underline">
                Create account
              </Link>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary min-h-12 w-full rounded-xl px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Signing in…' : 'Sign in with email'}
            </button>
          </form>

          {googleEnabled && (
            <div className="my-6 flex items-center gap-3 text-xs text-[var(--text-muted)]">
              <span className="h-px flex-1 bg-[var(--border)]" />
              <span>or</span>
              <span className="h-px flex-1 bg-[var(--border)]" />
            </div>
          )}

          <button
            type="button"
            disabled={!googleEnabled || submitting}
            onClick={handleGoogleSignIn}
            className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-5 text-sm font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--bg-soft)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <GoogleMark />
            {submitting ? 'Connecting…' : 'Continue with Google'}
          </button>
          {!googleEnabled && (
            <p className="mt-3 text-center text-xs text-[var(--text-muted)]">
              Google sign-in is unavailable right now. You can still sign in with your email and password.
            </p>
          )}

          <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
            By signing in, you agree to Touchline&apos;s{' '}
            <a href="/privacy" className="text-[var(--accent-text)] hover:underline">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </main>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}
