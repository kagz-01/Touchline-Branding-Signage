'use client';

import { useState } from 'react';
import { BRANDING_CATALOG_ITEMS } from '@/config/branding-catalog';

const APPAREL_PRODUCTS = BRANDING_CATALOG_ITEMS.filter(
  (product) => product.categorySlug === 'apparel',
);
const DEFAULT_PRODUCT = APPAREL_PRODUCTS[0];

if (!DEFAULT_PRODUCT) {
  throw new Error('The apparel specification guide requires at least one catalog product.');
}

export function ApparelSpecificationGuide() {
  const [selectedProductId, setSelectedProductId] = useState(DEFAULT_PRODUCT.id);
  const product =
    APPAREL_PRODUCTS.find((item) => item.id === selectedProductId) ?? DEFAULT_PRODUCT;
  const quoteParams = new URLSearchParams({
    brand: 'branding',
    service: `${product.title} (SKU: ${product.sku})`,
    source: 'apparel-specification-guide',
    brief: `Please confirm the current specifications, sizing, availability, and branding options for ${product.title} (SKU: ${product.sku}).`,
  });

  return (
    <div className="card-theme rounded-[var(--radius-lg)] border border-[var(--border)] p-6 shadow-xl md:p-10">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <span className="mb-1 block font-mono text-xs font-bold uppercase tracking-widest text-[var(--accent-text)]">
            Published catalog specifications
          </span>
          <h3 className="font-display text-2xl text-[var(--text)] md:text-3xl">
            Apparel Specification Guide
          </h3>
        </div>
        <span className="rounded-full bg-[var(--accent)]/10 px-3 py-1.5 font-mono text-xs font-semibold text-[var(--accent-text)]">
          Not lab-test data
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="space-y-4">
          <label className="flex flex-col gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Choose a catalog garment
            </span>
            <select
              value={product.id}
              onChange={(event) => setSelectedProductId(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] focus:border-[var(--accent-focus)] focus:outline-none"
            >
              {APPAREL_PRODUCTS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-semibold text-[var(--text)]">{product.title}</h4>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                SKU: {product.sku}
              </span>
            </div>
            <ul className="space-y-2">
              {product.specs.map((spec) => (
                <li
                  key={spec}
                  className="flex items-start gap-2 text-sm text-[var(--text-muted)]"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                    aria-hidden="true"
                  />
                  {spec}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-sm leading-relaxed text-[var(--text-muted)]">
            These details are transcribed from the published product catalog. They are not
            independent fabric-test results; confirm composition, sizing, care requirements,
            availability, and decoration suitability when requesting a quote.
          </p>
        </div>

        <div className="rounded-lg border border-[var(--accent)]/20 bg-[var(--accent)]/5 p-5">
          <h4 className="font-display text-lg text-[var(--text)]">
            Need a garment for a specific use?
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
            Share the work environment, expected wear and washing, size range, and branding
            method. The team can confirm the suitable specification before you order.
          </p>
          <a
            href={`/book?${quoteParams.toString()}`}
            className="btn-primary mt-5 inline-flex min-h-11 items-center gap-2 px-4 text-sm font-semibold"
          >
            Request a product quote <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </div>
  );
}
