'use client';

import { useEffect } from 'react';
import Image from 'next/image';

export type BrandingCartItem = {
  id: string;
  sku: string;
  title: string;
  image: string;
  priceKes: number;
  quantity: number;
};

export function BrandingCartDrawer({
  open,
  items,
  error,
  onClose,
  onQuantityChange,
  onRemove,
  onRequestQuote,
}: {
  open: boolean;
  items: BrandingCartItem[];
  error: string | null;
  onClose: () => void;
  onQuantityChange: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  onRequestQuote: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [onClose, open]);

  if (!open) return null;

  const subtotal = items.reduce((total, item) => total + item.priceKes * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-[90]">
      <button
        type="button"
        aria-label="Close cart"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/60 backdrop-blur-sm"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="branding-cart-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-[var(--border)] bg-[var(--surface)] shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-[var(--border)] px-5 py-5">
          <div>
            <h2 id="branding-cart-title" className="text-xl font-bold text-[var(--text)]">Your cart</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">Branding products for your quote</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text)] hover:bg-[var(--bg-soft)]"
            aria-label="Close cart"
          >
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <p className="text-base font-semibold text-[var(--text)]">Your cart is empty</p>
            <p className="mt-2 text-sm text-[var(--text-muted)]">Add priced Branding products, or request a quote for custom work.</p>
            <button type="button" onClick={onClose} className="mt-5 text-sm font-semibold text-[var(--accent-text)] hover:underline">
              Continue browsing
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-3 overflow-y-auto p-4">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-white">
                    <Image src={item.image} alt={item.title} fill sizes="80px" className="object-contain p-1" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-semibold text-[var(--text)]">{item.title}</p>
                    <p className="mt-0.5 text-[10px] font-mono text-[var(--text-muted)]">{item.sku}</p>
                    <p className="mt-1 text-xs font-semibold text-[var(--text)]">KES {item.priceKes.toLocaleString()} / unit</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-[var(--border)]">
                        <button
                          type="button"
                          aria-label={`Decrease ${item.title} quantity`}
                          onClick={() => onQuantityChange(item.id, item.quantity - 1)}
                          className="h-8 w-8 text-[var(--text)] hover:bg-[var(--bg-soft)]"
                        >
                          −
                        </button>
                        <span className="min-w-8 text-center text-xs text-[var(--text)]">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase ${item.title} quantity`}
                          onClick={() => onQuantityChange(item.id, item.quantity + 1)}
                          className="h-8 w-8 text-[var(--text)] hover:bg-[var(--bg-soft)]"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        className="text-xs text-[var(--text-muted)] underline-offset-2 hover:text-red-700 dark:hover:text-red-300 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-[var(--border)] p-5">
              <div className="flex items-center justify-between text-sm font-semibold text-[var(--text)]">
                <span>Indicative subtotal</span>
                <span>KES {subtotal.toLocaleString()}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                Branding, quantities and final pricing are confirmed in your quotation. No payment is taken here.
              </p>
              {error && <p role="alert" className="mt-3 text-xs text-red-700 dark:text-red-300">{error}</p>}
              <button
                type="button"
                onClick={onRequestQuote}
                className="btn-primary mt-4 flex min-h-12 w-full items-center justify-center rounded-xl px-5 text-sm font-semibold"
              >
                Get a quote for these items
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
