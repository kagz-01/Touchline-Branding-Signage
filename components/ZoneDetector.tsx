'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  detectClimateZone,
  CLIMATE_ZONES,
  type ClimateZone,
} from '@/config/branding-knowledge';

const ZONE_ICONS: Record<ClimateZone, React.ReactNode> = {
  coastal: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5"><path d="M2 16c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.5 0 2.5 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" /><path d="M2 20c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.5 0 2.5 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" /><path d="M8 10l4-6 4 6" /></svg>,
  highland: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5"><path d="M12 2L2 22h20L12 2z" /><path d="M8 14l4-6 4 6" /></svg>,
  lake: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5"><path d="M2 16c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.5 0 2.5 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" /><path d="M2 20c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.5 0 2.5 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" /><path d="M8 10l4-6 4 6" /></svg>,
  arid: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5"><path d="M2 20h20" /><circle cx="12" cy="8" r="4" /><path d="M4 16c1-2 3-3 5-3s3 1 5 3" /><path d="M14 14c1-1 2-2 4-2" /></svg>,
  urban: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5"><rect x="1" y="6" width="6" height="16" rx="1" /><rect x="9" y="2" width="6" height="20" rx="1" /><rect x="17" y="8" width="6" height="14" rx="1" /><line x1="4" y1="10" x2="4" y2="10.01" /><line x1="4" y1="14" x2="4" y2="14.01" /><line x1="12" y1="6" x2="12" y2="6.01" /><line x1="12" y1="10" x2="12" y2="10.01" /><line x1="20" y1="12" x2="20" y2="12.01" /><line x1="20" y1="16" x2="20" y2="16.01" /></svg>,
};

const ZONE_DESCRIPTIONS: Record<ClimateZone, string> = {
  coastal: 'Salt-air, moisture, and direct-sun exposure may matter for products used outdoors; conditions vary by site.',
  highland: 'Temperature and rainfall vary across this broad area; choose products for their actual use and care needs.',
  lake: 'Temperature and rainfall vary by location; consider moisture protection for transport and storage where needed.',
  arid: 'Heat, sun, and dust exposure may affect outdoor use; confirm product and decoration suitability for the location.',
  urban: 'This profile reflects a use context, not a climate classification; exposure depends on the venue.',
};

export function ZoneDetector() {
  const [location, setLocation] = useState('');
  const normalizedLocation = location.trim();
  const detectedZone = normalizedLocation.length > 2 ? detectClimateZone(normalizedLocation) : null;
  const zoneData = detectedZone ? CLIMATE_ZONES[detectedZone] : null;
  const locationNotMapped = normalizedLocation.length > 2 && !detectedZone;
  const quoteBrief = zoneData
    ? `I need advice on branded products for use in ${normalizedLocation} (${zoneData.name}). Please confirm product, material, and decoration suitability for my actual use and care requirements.`
    : '';
  const quoteHref = `/book?brand=branding&service=Not+sure+%2F+other&source=branding-climate-guide&brief=${encodeURIComponent(quoteBrief)}`;

  return (
    <div className="space-y-8">
      {/* Zone Input */}
      <div className="glass rounded-[var(--radius-lg)] p-8">
        <h3 className="font-display text-xl mb-4 text-[var(--text)]">Regional merchandise guide</h3>
        <p className="text-sm text-[var(--text-muted)] mb-6">
          Enter a supported Kenyan town or area for broad product-planning considerations, not a precise climate classification or live forecast.
        </p>

        <div className="relative">
          <label htmlFor="branding-location" className="sr-only">
            Town or county
          </label>
          <input
            id="branding-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Nairobi or Mombasa"
            aria-describedby="branding-location-help"
            className="w-full bg-transparent border-b-2 border-[var(--border)] pb-3 pr-32 text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-focus)] focus:outline-none transition-colors rounded-none text-lg"
          />
          {detectedZone && (
            <div className="absolute right-0 top-0 flex items-center gap-2">
              <span className="text-[var(--accent-text)]">{ZONE_ICONS[detectedZone]}</span>
              <span className="font-mono text-xs text-[var(--accent-text)] uppercase tracking-widest">
                Regional profile
              </span>
            </div>
          )}
        </div>
        <p id="branding-location-help" className="mt-3 text-xs text-[var(--text-muted)]">
          Examples currently covered: Nairobi, Nakuru, Mombasa, Kisumu, and Garissa.
        </p>
        {locationNotMapped && (
          <p role="status" className="mt-3 text-sm text-[var(--text-muted)]">
            We do not have a mapped profile for that place yet. Try one of the example locations above; we will not assume a profile.
          </p>
        )}
        <p className="mt-3 text-xs text-[var(--text-muted)]">
          For current local conditions, check the Kenya Meteorological Department&apos;s{' '}
          <a href="https://meteo.go.ke/mapviewer" target="_blank" rel="noreferrer" className="underline underline-offset-2 text-[var(--accent-text)]">
            MapViewer
          </a>{' '}
          and{' '}
          <a href="https://meteo.go.ke/Services/climate/" target="_blank" rel="noreferrer" className="underline underline-offset-2 text-[var(--accent-text)]">
            climate services
          </a>
          .
        </p>
      </div>

      {/* Zone Results */}
      {zoneData && (
        <div className="grid md:grid-cols-2 gap-6 animate-fade-in-up">
          {/* Climate Conditions */}
          <div className="glass rounded-[var(--radius-lg)] p-6">
            <h4 className="font-display text-lg mb-4 text-[var(--text)]">Broad regional context</h4>
            <p className="text-sm text-[var(--text-muted)] mb-4">{ZONE_DESCRIPTIONS[detectedZone!]}</p>
            <div className="flex flex-wrap gap-2">
              {zoneData.conditions.map((cond) => (
                <span key={cond} className="px-3 py-1 rounded-full bg-[var(--accent)]/10 text-[var(--accent-text)] text-xs font-mono">
                  {cond}
                </span>
              ))}
            </div>
          </div>

          {/* Material Recommendations */}
          <div className="glass rounded-[var(--radius-lg)] p-6">
            <h4 className="font-display text-lg mb-4 text-[var(--text)]">Product factors to discuss</h4>
            <ul className="space-y-2">
              {zoneData.materialRecommendations.slice(0, 5).map((mat) => (
                <li key={mat} className="flex items-start gap-2 text-sm text-[var(--text-muted)]">
                  <span className="text-[var(--accent-text)] mt-0.5">✓</span>
                  {mat}
                </li>
              ))}
            </ul>
          </div>

          {/* Durability Guidelines */}
          <div className="glass rounded-[var(--radius-lg)] p-6">
            <h4 className="font-display text-lg mb-4 text-[var(--text)]">Checks before ordering</h4>
            <ul className="space-y-2">
              {zoneData.durabilityGuidelines.map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-sm text-[var(--text-muted)]">
                  <span className="text-amber-800 dark:text-amber-300 mt-0.5">⚠</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          {/* Best Methods */}
          <div className="glass rounded-[var(--radius-lg)] p-6">
            <h4 className="font-display text-lg mb-2 text-[var(--text)]">Methods to compare, not a ranking</h4>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              The right method depends on the product, artwork, expected wear, and care instructions.
            </p>
            <div className="flex flex-wrap gap-2">
              {zoneData.brandingMethods.map((method) => (
                <span key={method} className="px-3 py-1 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-mono uppercase">
                  {method.replace(/-/g, ' ')}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {zoneData && (
        <div className="glass rounded-[var(--radius-lg)] p-6 sm:p-8 border border-[var(--border)]">
          <h4 className="font-display text-lg text-[var(--text)] mb-2">Want a product-specific recommendation?</h4>
          <p className="text-sm text-[var(--text-muted)] mb-5">
            Share the product, where it will be used, and how it will be cared for. Our team can confirm suitability and pricing for your actual requirements.
          </p>
          <Link href={quoteHref} className="btn-primary inline-flex min-h-11 items-center px-5 py-2.5 text-sm font-semibold">
            Request a product-specific quote
          </Link>
        </div>
      )}
    </div>
  );
}
