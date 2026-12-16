'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { BrandId } from '@/lib/brand';

type FlowMode = 'register' | 'forgot' | 'reset' | 'verify';

const divisionNames: Record<BrandId, string> = {
  hub: 'Touchline',
  branding: 'Touchline Branding',
  signage: 'Touchline Signage',
};

const inputClass = 'mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent-focus)] focus:ring-2 focus:ring-[var(--accent-focus)]/20';

export default function AccountAccessFlow({
  mode,
  division,
  backHref,
  token,
}: {
  mode: FlowMode;
  division: BrandId;
  backHref: string;
  token?: string;
}) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const verificationStarted = useRef(false);

  const loginHref = `/account/login?division=${division}`;
  const titles: Record<FlowMode, string> = {
    register: 'Create your account',
    forgot: 'Reset your password',
    reset: 'Choose a new password',
    verify: 'Verify your email',
  };
  const descriptions: Record<FlowMode, string> = {
    register: 'Use a work email you can access. We’ll send a verification link before activating the account.',
    forgot: 'Enter the email address on your account. If it is verified, we’ll send password reset instructions.',
    reset: 'Choose a new password for your Touchline account.',
    verify: 'We’re confirming the email address for your account.',
  };

  useEffect(() => {
    if (mode !== 'register' || !window.location.hash.startsWith('#email=')) return;
    const pendingEmail = new URLSearchParams(window.location.hash.slice(1)).get('email')?.trim();
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}`);
    if (pendingEmail && pendingEmail.length <= 254) setEmail(pendingEmail);
  }, [mode]);

  useEffect(() => {
    if (mode !== 'verify' || verificationStarted.current) return;
    verificationStarted.current = true;

    if (!token) {
      setError('This verification link is missing or invalid.');
      return;
    }

    window.history.replaceState(window.history.state, '', `/account/verify?division=${division}`);
    setBusy(true);
    void fetch('/api/account/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? 'We could not verify this email.');
        setMessage('Your email is verified. You can now sign in.');
      })
      .catch((requestError: unknown) => {
        setError(requestError instanceof Error ? requestError.message : 'We could not verify this email.');
      })
      .finally(() => setBusy(false));
  }, [division, mode, token]);

  useEffect(() => {
    if (mode === 'reset' && token) {
      window.history.replaceState(window.history.state, '', `/account/reset-password?division=${division}`);
    }
  }, [division, mode, token]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if ((mode === 'register' || mode === 'reset') && password !== confirmation) {
      setError('The passwords do not match.');
      return;
    }
    if ((mode === 'register' || mode === 'reset') && password.length < 12) {
      setError('Use at least 12 characters for your password.');
      return;
    }

    const endpoint = mode === 'register'
      ? '/api/account/register'
      : mode === 'forgot'
        ? '/api/account/password/forgot'
        : '/api/account/password/reset';
    const payload = mode === 'register'
      ? { fullName, email, password, division }
      : mode === 'forgot'
        ? { email, division }
        : { token, password };

    setBusy(true);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? 'We could not complete this request. Please try again.');
      }

      setMessage(
        mode === 'register'
          ? data.message
          : mode === 'forgot'
            ? data.message
            : 'Your password has been updated. Sign in with your new password.',
      );
      if (mode === 'register' || mode === 'forgot' || mode === 'reset') {
        setPassword('');
        setConfirmation('');
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'We could not complete this request.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 py-10">
      <div className="w-full max-w-md">
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
          <a href={backHref} className="text-xs font-mono uppercase tracking-widest text-[var(--accent-text)] hover:underline">
            ← Back to {divisionNames[division]}
          </a>
          <div className="mt-7">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-[var(--accent-text)]">Your Touchline account</p>
            <h1 className="mt-2 text-2xl font-bold text-[var(--text)]">{titles[mode]}</h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{descriptions[mode]}</p>
          </div>

          {error && (
            <p role="alert" className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
          {message && (
            <p role="status" className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
              {message}
            </p>
          )}

          {mode === 'verify' ? (
            busy && <p className="mt-6 text-sm text-[var(--text-muted)]">Checking your verification link…</p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'register' && (
                <label className="block text-sm font-medium text-[var(--text)]">
                  Full name
                  <input
                    className={inputClass}
                    autoComplete="name"
                    maxLength={100}
                    required
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                  />
                </label>
              )}
              {(mode === 'register' || mode === 'forgot') && (
                <label className="block text-sm font-medium text-[var(--text)]">
                  Email address
                  <input
                    className={inputClass}
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </label>
              )}
              {(mode === 'register' || mode === 'reset') && (
                <>
                  <label className="block text-sm font-medium text-[var(--text)]">
                    New password
                    <input
                      className={inputClass}
                      type="password"
                      autoComplete="new-password"
                      minLength={12}
                      maxLength={128}
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                    <span className="mt-1 block text-xs text-[var(--text-muted)]">Use at least 12 characters.</span>
                  </label>
                  <label className="block text-sm font-medium text-[var(--text)]">
                    Confirm password
                    <input
                      className={inputClass}
                      type="password"
                      autoComplete="new-password"
                      minLength={12}
                      maxLength={128}
                      required
                      value={confirmation}
                      onChange={(event) => setConfirmation(event.target.value)}
                    />
                  </label>
                </>
              )}
              {mode === 'reset' && !token && (
                <p className="text-sm text-red-600 dark:text-red-400">This reset link is missing its token. Request another link.</p>
              )}
              <button
                type="submit"
                disabled={busy || (mode === 'reset' && !token)}
                className="btn-primary min-h-12 w-full rounded-xl px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy
                  ? 'Please wait…'
                  : mode === 'register'
                    ? 'Create account'
                    : mode === 'forgot'
                      ? 'Send reset link'
                      : 'Update password'}
              </button>
            </form>
          )}

          <div className="mt-6 text-center text-sm text-[var(--text-muted)]">
            <Link href={loginHref} className="font-semibold text-[var(--accent-text)] hover:underline">
              Return to sign in
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
