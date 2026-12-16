'use client';

import { useState } from 'react';

interface SurfacePreset {
  id: string;
  name: string;
  baseColor: string;
}

const SURFACE_PRESETS: SurfacePreset[] = [
  { id: 'light-textile', name: 'Light textile', baseColor: '#f5f3ee' },
  { id: 'dark-textile', name: 'Dark textile', baseColor: '#272727' },
  { id: 'natural-canvas', name: 'Natural canvas', baseColor: '#d8c9a7' },
  { id: 'coated-metal', name: 'Dark coated metal', baseColor: '#353b3a' },
];

export function BrandColorPreview() {
  const [sampleColor, setSampleColor] = useState('#1f4e79');
  const [brandReference, setBrandReference] = useState('');
  const [activeSurfaceId, setActiveSurfaceId] = useState(SURFACE_PRESETS[0].id);
  const surface =
    SURFACE_PRESETS.find((item) => item.id === activeSurfaceId) ?? SURFACE_PRESETS[0];
  const referenceNote = brandReference.trim()
    ? ` Customer color reference: ${brandReference.trim()}.`
    : '';
  const quoteParams = new URLSearchParams({
    brand: 'branding',
    service: 'Brand color proof and merchandise consultation',
    source: 'branding-color-preview',
    brief: `Please advise on a physical color proof for ${sampleColor.toUpperCase()} on ${surface.name}.${referenceNote} Confirm available materials, decoration process, and any sample cost.`,
  });

  return (
    <div className="card-theme rounded-[var(--radius-lg)] border border-[var(--border)] p-6 shadow-xl md:p-10">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <span className="mb-1 block font-mono text-xs font-bold uppercase tracking-widest text-[var(--accent-text)]">
            Digital preview
          </span>
          <h3 className="font-display text-2xl text-[var(--text)] md:text-3xl">
            Brand Color on Material
          </h3>
        </div>
        <span className="rounded-full bg-[var(--accent)]/10 px-3 py-1.5 font-mono text-xs font-semibold text-[var(--accent-text)]">
          Illustrative only
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="space-y-6">
          <label className="flex items-center gap-4">
            <input
              type="color"
              value={sampleColor}
              onChange={(event) => setSampleColor(event.target.value)}
              aria-label="Choose a sample brand color"
              className="h-12 w-14 cursor-pointer rounded border border-[var(--border)] bg-[var(--bg)] p-1"
            />
            <span>
              <span className="block text-sm font-semibold text-[var(--text)]">
                Choose a sample color
              </span>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {sampleColor.toUpperCase()}
              </span>
            </span>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--text)]">
              Brand color reference <span className="font-normal text-[var(--text-muted)]">(optional)</span>
            </span>
            <input
              type="text"
              value={brandReference}
              onChange={(event) => setBrandReference(event.target.value)}
              maxLength={80}
              placeholder="Enter your supplied color code or reference"
              className="min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-focus)] focus:outline-none"
            />
          </label>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-[var(--text)]">
              Preview against an example background
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {SURFACE_PRESETS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={activeSurfaceId === item.id}
                  onClick={() => setActiveSurfaceId(item.id)}
                  className={`min-h-11 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                    activeSurfaceId === item.id
                      ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--bg-soft)] text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="space-y-4">
          <div
            role="img"
            aria-label={`Illustrative color preview: ${sampleColor.toUpperCase()} on ${surface.name}`}
            className="flex min-h-56 items-center justify-center rounded-xl border border-[var(--border)] p-8"
            style={{ backgroundColor: surface.baseColor }}
          >
            <div
              className="flex h-32 w-48 items-center justify-center rounded-lg border border-black/20 shadow-md"
              style={{ backgroundColor: sampleColor }}
            />
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-muted)]">
            This screen preview does not simulate ink, dye, material texture, lighting, or
            production color matching. If color accuracy matters, provide your brand reference
            and request a physical proof for approval.
          </p>
          <a
            href={`/book?${quoteParams.toString()}`}
            className="btn-primary inline-flex min-h-11 items-center gap-2 px-4 text-sm font-semibold"
          >
            Request a color proof or quote <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </div>
  );
}
