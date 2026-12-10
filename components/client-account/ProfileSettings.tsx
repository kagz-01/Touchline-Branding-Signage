'use client';

import { useEffect, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { useSession } from 'next-auth/react';
import type { ClientProfile } from '@/lib/client-profile';

const fieldClass = 'mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] outline-none focus:border-[var(--accent-focus)] focus:ring-2 focus:ring-[var(--accent-focus)]/20';

const contactOptions: Array<{ value: ClientProfile['preferred_contact']; label: string; detail: string }> = [
  { value: 'email', label: 'Email', detail: 'Send follow-up to my account email' },
  { value: 'phone', label: 'Phone', detail: 'Call me using my saved number' },
  { value: 'whatsapp', label: 'WhatsApp', detail: 'Contact me on WhatsApp' },
];

function createInitialProfile(email: string, name: string | null): ClientProfile {
  return {
    email,
    full_name: name ?? '',
    phone: null,
    company_name: null,
    job_title: null,
    department: null,
    address_line_1: null,
    address_line_2: null,
    city: null,
    county: null,
    postal_code: null,
    country: 'Kenya',
    preferred_contact: 'email',
  };
}

export default function ProfileSettings({
  user,
}: {
  user: { name: string | null; email: string };
}) {
  const { update } = useSession();
  const [profile, setProfile] = useState(() => createInitialProfile(user.email, user.name));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      try {
        const response = await fetch('/api/client/profile', {
          signal: controller.signal,
          cache: 'no-store',
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? 'We could not load your profile.');
        setProfile(data.profile as ClientProfile);
      } catch (loadError) {
        if (loadError instanceof DOMException && loadError.name === 'AbortError') return;
        setError(loadError instanceof Error ? loadError.message : 'We could not load your profile.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadProfile();
    return () => controller.abort();
  }, []);

  function updateField<K extends keyof ClientProfile>(key: K, value: ClientProfile[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const response = await fetch('/api/client/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'We could not save your profile.');

      const savedProfile = data.profile as ClientProfile;
      setProfile(savedProfile);
      if (savedProfile.full_name !== user.name) {
        await update({ name: savedProfile.full_name });
      }
      setNotice('Your profile has been saved.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'We could not save your profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-[var(--accent-text)]">Your account</p>
        <h1 className="mt-2 text-3xl font-bold text-[var(--text)]">Profile settings</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--text-muted)]">
          Keep your contact and business details up to date so our team can follow up on your requests.
        </p>
      </header>

      {error && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
          {notice}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-[var(--text)]">Personal details</h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">Your sign-in email stays tied to your account identity.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-[var(--text)]">
              Full name
              <input
                className={fieldClass}
                autoComplete="name"
                maxLength={100}
                required
                value={profile.full_name}
                onChange={(event) => updateField('full_name', event.target.value)}
                disabled={loading}
              />
            </label>
            <label className="block text-sm font-medium text-[var(--text)]">
              Sign-in email
              <input
                className={`${fieldClass} cursor-not-allowed opacity-75`}
                type="email"
                autoComplete="email"
                value={profile.email}
                readOnly
                aria-describedby="email-account-note"
              />
            </label>
            <p id="email-account-note" className="text-xs text-[var(--text-muted)] sm:col-span-2">
              Email changes are not available here. Contact Touchline if you need help with your sign-in address.
            </p>
            <label className="block text-sm font-medium text-[var(--text)] sm:col-span-2">
              Phone number
              <input
                className={fieldClass}
                type="tel"
                autoComplete="tel"
                maxLength={24}
                placeholder="+254 7XX XXX XXX"
                value={profile.phone ?? ''}
                onChange={(event) => updateField('phone', event.target.value)}
                disabled={loading}
              />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-[var(--text)]">Business details</h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">Optional details to help us understand who we’re working with.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Company / organization" value={profile.company_name} onChange={(value) => updateField('company_name', value)} autoComplete="organization" maxLength={120} disabled={loading} />
            <TextField label="Job title / role" value={profile.job_title} onChange={(value) => updateField('job_title', value)} autoComplete="organization-title" maxLength={100} disabled={loading} />
            <TextField label="Department" value={profile.department} onChange={(value) => updateField('department', value)} maxLength={100} disabled={loading} />
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-[var(--text)]">Business address</h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">Add an address if it is relevant to your requests.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Address line 1" value={profile.address_line_1} onChange={(value) => updateField('address_line_1', value)} autoComplete="address-line1" maxLength={160} disabled={loading} />
            <TextField label="Address line 2" value={profile.address_line_2} onChange={(value) => updateField('address_line_2', value)} autoComplete="address-line2" maxLength={160} disabled={loading} />
            <TextField label="Town / city" value={profile.city} onChange={(value) => updateField('city', value)} autoComplete="address-level2" maxLength={100} disabled={loading} />
            <TextField label="County / region" value={profile.county} onChange={(value) => updateField('county', value)} autoComplete="address-level1" maxLength={100} disabled={loading} />
            <TextField label="Postal code" value={profile.postal_code} onChange={(value) => updateField('postal_code', value)} autoComplete="postal-code" maxLength={24} disabled={loading} />
            <TextField label="Country" value={profile.country} onChange={(value) => updateField('country', value)} autoComplete="country-name" maxLength={80} disabled={loading} />
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <fieldset>
            <legend className="text-base font-semibold text-[var(--text)]">Preferred follow-up method</legend>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              This guides our team when following up. It does not turn on automatic notifications.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {contactOptions.map((option) => (
                <label
                  key={option.value}
                  className={`flex min-h-20 cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors focus-within:ring-2 focus-within:ring-[var(--accent-focus)]/30 ${
                    profile.preferred_contact === option.value
                      ? 'border-[var(--accent)] bg-[var(--accent)]/5'
                      : 'border-[var(--border)] hover:border-[var(--accent)]'
                  }`}
                >
                  <input
                    type="radio"
                    name="preferred_contact"
                    value={option.value}
                    checked={profile.preferred_contact === option.value}
                    onChange={() => updateField('preferred_contact', option.value)}
                    disabled={loading}
                    className="mt-1 accent-[var(--accent)]"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-[var(--text)]">{option.label}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-[var(--text-muted)]">{option.detail}</span>
                  </span>
                </label>
              ))}
            </div>
            {profile.preferred_contact !== 'email' && !profile.phone?.trim() && (
              <p className="mt-3 text-xs text-amber-700 dark:text-amber-300">
                Add a phone number above before saving Phone or WhatsApp as your preferred method.
              </p>
            )}
          </fieldset>
        </section>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[var(--text-muted)]">
            Profile details are used to support your Touchline requests. See our{' '}
            <a href="/privacy" className="font-semibold text-[var(--accent-text)] hover:underline">Privacy Policy</a>.
          </p>
          <button
            type="submit"
            disabled={loading || saving}
            className="btn-primary min-h-12 rounded-xl px-6 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Saving…' : loading ? 'Loading…' : 'Save profile'}
          </button>
        </div>
      </form>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  disabled,
  ...inputProps
}: {
  label: string;
  value: string | null;
  onChange: (value: string) => void;
  disabled?: boolean;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'disabled'>) {
  return (
    <label className="block text-sm font-medium text-[var(--text)]">
      {label}
      <input
        {...inputProps}
        className={fieldClass}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
      />
    </label>
  );
}
