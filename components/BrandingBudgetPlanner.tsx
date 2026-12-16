'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import {
  BRANDING_CATALOG_CATEGORIES,
  BRANDING_CATALOG_ITEMS,
} from '@/config/branding-catalog';
import { trackHciEvent } from '@/lib/hci-analytics';

const PRICED_CATEGORIES = BRANDING_CATALOG_CATEGORIES.slice(1)
  .map((category) => ({
    ...category,
    products: BRANDING_CATALOG_ITEMS.filter(
      (product) =>
        product.categorySlug === category.slug && product.priceKes > 0,
    ),
  }))
  .filter((category) => category.products.length > 0);

const PRICED_PRODUCTS = PRICED_CATEGORIES.flatMap((category) => category.products);
const DEFAULT_PRODUCT =
  PRICED_PRODUCTS.find((product) => product.id === 'TEE-PRM-05') ??
  PRICED_PRODUCTS[0];

if (!DEFAULT_PRODUCT) {
  throw new Error('The merchandise planner requires at least one priced catalog product.');
}

const QUANTITY_PRESETS = [50, 100, 250, 500, 1000, 2000];

function formatKes(amount: number): string {
  return `KES ${amount.toLocaleString('en-KE')}`;
}

export function BrandingBudgetPlanner() {
  const [selectedCategorySlug, setSelectedCategorySlug] = useState(
    DEFAULT_PRODUCT.categorySlug,
  );
  const [selectedProductId, setSelectedProductId] = useState(DEFAULT_PRODUCT.id);
  const [quantity, setQuantity] = useState(100);

  const category =
    PRICED_CATEGORIES.find((item) => item.slug === selectedCategorySlug) ??
    PRICED_CATEGORIES[0];
  const products = category.products;
  const product =
    products.find((item) => item.id === selectedProductId) ?? products[0];
  const subtotal = product.priceKes * quantity;
  const quoteParams = new URLSearchParams({
    brand: 'branding',
    service: `${product.title} (SKU: ${product.sku})`,
    quantity: String(quantity),
    brief: [
      `Requested quantity: ${quantity} units.`,
      `Product: ${product.title} (SKU: ${product.sku}).`,
      `Published indicative unit price: ${formatKes(product.priceKes)}.`,
      `Indicative product subtotal: ${formatKes(subtotal)}.`,
      'Please confirm current availability, final branding and finishing price, quantity pricing, and delivery.',
    ].join(' '),
    source: 'merchandise-budget-planner',
  });

  return (
    <div className="space-y-6">
      <div className="card-surface rounded-2xl border border-[var(--border)] p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col justify-between gap-2 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-xl font-bold text-[var(--text)] sm:text-2xl">
              Merchandise Budget Planner
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)] sm:text-sm">
              Estimate a product subtotal from Touchline&apos;s published catalog, then carry
              your selection into a quote request.
            </p>
          </div>
          <span className="w-fit rounded-full bg-[var(--accent)]/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-text)]">
            Indicative pricing
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <label className="flex min-w-0 flex-col gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Product category
            </span>
            <select
              value={selectedCategorySlug}
              onChange={(event) => {
                const nextCategory = PRICED_CATEGORIES.find(
                  (item) => item.slug === event.target.value,
                );
                if (!nextCategory) return;
                setSelectedCategorySlug(nextCategory.slug);
                setSelectedProductId(nextCategory.products[0].id);
              }}
              className="min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] focus:border-[var(--accent-focus)] focus:outline-none"
            >
              {PRICED_CATEGORIES.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex min-w-0 flex-col gap-2">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Product
            </span>
            <select
              value={product.id}
              onChange={(event) => setSelectedProductId(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] focus:border-[var(--accent-focus)] focus:outline-none"
            >
              {products.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title} ({item.sku}) — {formatKes(item.priceKes)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-5 flex min-w-0 flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)] p-4 sm:flex-row sm:items-center">
          <Image
            src={product.image}
            alt=""
            width={96}
            height={96}
            className="size-24 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              {product.category} · SKU {product.sku}
            </p>
            <h4 className="mt-1 font-display text-lg font-semibold text-[var(--text)]">
              {product.title}
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
              {product.specs.slice(0, 2).join(' · ')}
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-[var(--border)] pt-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="branding-order-quantity"
              className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]"
            >
              Order quantity
            </label>
            <output
              htmlFor="branding-order-quantity"
              className="rounded border border-[var(--border)] bg-[var(--bg-soft)] px-2.5 py-1 font-mono text-sm font-bold text-[var(--accent-text)]"
            >
              {quantity.toLocaleString('en-KE')} units
            </output>
          </div>
          <input
            type="range"
            min="1"
            max="2000"
            step="1"
            id="branding-order-quantity"
            value={quantity}
            aria-valuetext={`${quantity.toLocaleString('en-KE')} units`}
            onChange={(event) => setQuantity(Number(event.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[var(--border)] accent-[var(--accent)]"
          />
          <div className="mt-1.5 flex flex-wrap justify-between gap-x-3 gap-y-1 font-mono text-[10px] text-[var(--text-muted)]">
            <span>1 unit</span>
            <span>2,000 units</span>
          </div>
          <div className="mt-2 flex flex-wrap justify-between gap-x-3 gap-y-1">
            {QUANTITY_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                aria-pressed={quantity === preset}
                aria-label={`Set order quantity to ${preset.toLocaleString('en-KE')} units`}
                onClick={() => setQuantity(preset)}
                className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded px-1 font-mono text-[10px] text-[var(--text-muted)] transition-colors ${
                  quantity === preset
                    ? 'font-bold text-[var(--accent-text)]'
                    : 'hover:text-[var(--text)]'
                }`}
              >
                {preset.toLocaleString('en-KE')}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card-surface rounded-xl border border-[var(--border)] p-5 text-center shadow-xs">
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Indicative catalog unit price
          </span>
          <span className="mb-1 block font-display text-2xl font-bold text-[var(--text)] sm:text-3xl">
            {formatKes(product.priceKes)}
          </span>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            Per unit · SKU {product.sku}
          </span>
        </div>

        <div className="card-surface rounded-xl border-2 border-[var(--accent)] bg-[var(--surface)] p-5 text-center shadow-md">
          <span className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent-text)]">
            Indicative product subtotal
          </span>
          <span className="mb-1 block font-display text-2xl font-bold text-[var(--accent-text)] sm:text-3xl">
            {formatKes(subtotal)}
          </span>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            {formatKes(product.priceKes)} × {quantity.toLocaleString('en-KE')} units
          </span>
        </div>
      </div>

      <div className="card-surface rounded-2xl border border-[var(--border)] p-5 sm:p-6">
        <p className="text-sm leading-relaxed text-[var(--text-muted)]">
          This is a planning subtotal based on the listed unit price, not a final quote.
          Confirm current availability, branding or finishing options, quantity pricing,
          and delivery with our team.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href={`/book?${quoteParams.toString()}`}
            className="btn-primary inline-flex min-h-11 items-center justify-center px-6 py-3 text-sm font-semibold"
          >
            Request a confirmed quote
          </Link>
          <Link
            href="/portfolio?brand=branding#catalog-showcase"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)]"
          >
            Browse the full catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
