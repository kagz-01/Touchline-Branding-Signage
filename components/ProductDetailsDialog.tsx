'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

export interface ProductDetails {
  id: string;
  title: string;
  category: string;
  image?: string;
  alt?: string;
  description: string;
  detailsHeading: string;
  details: string[];
  division: 'branding' | 'signage';
}

export function ProductDetailsDialog({
  product,
  onClose,
}: {
  product: ProductDetails;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    document.body.style.overflow = 'hidden';
    dialog?.querySelector<HTMLButtonElement>('[data-product-dialog-close]')?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab' || !dialog) return;
      const focusable = [...dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )].filter((element) => element.getClientRects().length > 0);
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-dialog-title"
        aria-describedby="product-dialog-description"
        tabIndex={-1}
        className={`relative flex max-h-[90dvh] w-full flex-col overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl ${
          product.image ? 'max-w-5xl md:grid md:grid-cols-2' : 'max-w-2xl'
        }`}
      >
        {product.image && (
          <div className="relative aspect-square w-full shrink-0 bg-white md:aspect-auto md:min-h-[480px]">
            <Image
              src={product.image}
              alt={product.alt ?? product.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="bg-white object-contain"
            />
            <span className="absolute left-4 top-4 rounded bg-black/75 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-white">
              {product.category}
            </span>
          </div>
        )}

        <div className="flex min-h-0 flex-col p-5 sm:p-8">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <span className="mb-2 block font-mono text-[10px] uppercase tracking-widest text-[var(--accent-text)]">
                Product overview
              </span>
              <h2 id="product-dialog-title" className="font-display text-2xl font-bold text-[var(--text)]">
                {product.title}
              </h2>
            </div>
            <button
              type="button"
              data-product-dialog-close
              aria-label="Close product details"
              onClick={onClose}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full p-0 text-[var(--text-muted)] hover:bg-[var(--bg-soft)] hover:text-[var(--text)]"
            >
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <p id="product-dialog-description" className="mb-6 text-sm leading-relaxed text-[var(--text-muted)]">
            {product.description}
          </p>

          <div className="mb-6 rounded-xl border border-[var(--border)] bg-[var(--bg-soft)] p-4">
            <h3 className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {product.detailsHeading}
            </h3>
            <ul className="space-y-2">
              {product.details.map((detail) => (
                <li key={detail} className="flex gap-2 text-sm text-[var(--text)]">
                  <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mb-6 text-xs leading-relaxed text-[var(--text-muted)]">
            Share your preferred quantity, artwork, and delivery location. Final product specifications and availability are confirmed in your quote.
          </p>

          <div className="mt-auto flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/book?brand=${product.division}&service=${encodeURIComponent(`Something similar to ${product.title}`)}`}
              className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-3 text-center text-sm font-bold text-[var(--accent-ink)] transition-opacity hover:opacity-90"
            >
              Ask for something similar
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--border)] px-5 py-3 text-sm font-semibold text-[var(--text)] hover:bg-[var(--bg-soft)]"
            >
              Continue browsing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
