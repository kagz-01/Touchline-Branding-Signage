import { Suspense } from 'react';
import { getBrandFromHeaders } from '@/lib/get-brand-server';
import { getBrand } from '@/config/brands';
import { redirect } from 'next/navigation';
import { BookingForm } from '@/components/BookingForm';
import { Parallax } from '@/components/Parallax';

function BookingFormWrapper({ brand }: { brand: ReturnType<typeof getBrand> }) {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <BookingForm brand={brand} />
    </Suspense>
  );
}

export default function BookPage({ searchParams }: { searchParams?: { brand?: string } }) {
  const brandFromHeader = getBrandFromHeaders();
  const requestedBrand = searchParams?.brand;
  
  // Resolve effective brand: prioritize query param, then header, defaulting to 'branding' on hub
  const effectiveBrandId: 'branding' | 'signage' =
    requestedBrand === 'branding' || requestedBrand === 'signage'
      ? requestedBrand
      : brandFromHeader === 'signage'
        ? 'signage'
        : 'branding';

  const brand = getBrand(effectiveBrandId);
  const isSignage = brand.id === 'signage';

  const trustItems = [
    {
      label: 'Response within one business day',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      ),
    },
    {
      label: isSignage ? 'Free site visit' : 'Product guidance',
      icon: isSignage ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
          <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
          <path d="m12 3 8.5 4.5L12 12 3.5 7.5 12 3Z" />
          <path d="M3.5 12 12 16.5l8.5-4.5M3.5 16.5 12 21l8.5-4.5" />
        </svg>
      ),
    },
    {
      label: 'Detailed quotation',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
          <path d="M7 3.5h7l4 4V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" />
          <path d="M14 3.5V8h4M9 12h6M9 16h6" />
        </svg>
      ),
    },
    {
      label: 'No obligation',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
          <path d="m12 3 7 3v5c0 4.5-2.9 7.8-7 10-4.1-2.2-7-5.5-7-10V6l7-3Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      ),
    },
  ];

  return (
    <section className="relative min-h-screen overflow-hidden">
      {/* Background orbs */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="gradient-orb gradient-orb-accent w-[40vw] h-[40vw] -top-[10vw] -right-[10vw] animate-pulse-soft" />
        <div className="gradient-orb gradient-orb-warm w-[30vw] h-[30vw] bottom-0 -left-[10vw] animate-float" />
      </div>

      <div className="relative z-10 max-w-content mx-auto px-6 py-16 md:py-24">
        {/* Header */}
        <Parallax speed={0.2}>
          <div className="mb-16 max-w-3xl">
            <div className="flex items-center gap-3 mb-6">
              <span className="line-accent" />
              <span className="text-mono-label text-[10px] uppercase tracking-[0.18em] text-[var(--accent-text)]">
                {isSignage ? 'Signage enquiry' : 'Branding enquiry'}
              </span>
            </div>

            <h1 className="text-display text-4xl md:text-6xl mb-6 text-balance">
              Plan your <span className="accent-word">{isSignage ? 'signage' : 'branding'}</span> project.
            </h1>

            <p className="text-editorial-lg max-w-2xl">
              {isSignage
                ? 'Share the site, sign type and installation scope. Our team will review your brief and get back to you within one business day.'
                : 'Share the products, quantities and branding requirements. Our team will review your brief and get back to you within one business day.'}
            </p>
          </div>
        </Parallax>

        {/* Trust strip */}
        <ul
          aria-label="What to expect"
          className="mb-16 grid grid-cols-2 gap-x-4 gap-y-4 border-b border-[var(--border)] pb-8 sm:flex sm:flex-wrap sm:gap-x-8"
        >
          {trustItems.map((item) => (
            <li key={item.label} className="flex min-w-0 items-center gap-3">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/5 text-[var(--accent-text)]">
                {item.icon}
              </span>
              <span className="text-mono-label text-[10px] font-medium tracking-wide sm:text-[11px]">
                {item.label}
              </span>
            </li>
          ))}
        </ul>

        {/* Form */}
        <BookingFormWrapper brand={brand} />
      </div>
    </section>
  );
}
