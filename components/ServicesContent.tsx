'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import type { BrandConfig } from '@/config/brands';
import {
  METHOD_GUIDES,
  INDUSTRY_GUIDES,
  HOT_PRODUCTS_KE,
  type IndustrySector,
  type BrandingMethod,
} from '@/config/branding-knowledge';
import { ServicesGrid } from './ServicesGrid';
import { CrossSellBanner } from './CrossSellBanner';
import { Reveal } from './Reveal';
import { ZoneDetector } from './ZoneDetector';
import { ProjectPhoto } from './ProjectPhoto';
import { FastQuoteWidget } from './FastQuoteWidget';
import { ApparelSpecificationGuide } from './ApparelSpecificationGuide';
import { BrandingBudgetPlanner } from './BrandingBudgetPlanner';
import { BrandColorPreview } from './BrandColorPreview';
import { TurnaroundDeliveryScheduler } from './TurnaroundDeliveryScheduler';
import { ProductDetailsDialog, type ProductDetails } from './ProductDetailsDialog';

type BrandingCapability = ProductDetails & {
  image: string;
  alt: string;
  summary: string;
  highlights: string[];
};

const BRANDING_CAPABILITIES: BrandingCapability[] = [
  {
    id: 'corporate-apparel',
    division: 'branding',
    title: 'Executive Corporate Polos & Staff Apparel',
    category: 'Apparel & uniforms',
    image: '/images/branding/apparel-executive-polo.webp',
    alt: 'Executive corporate polo shirt',
    summary: 'Corporate polos and staff apparel with branding options chosen for the garment and artwork.',
    description:
      'Choose garment styles, fabric and colour options, size range, and branding placement. We confirm the final garment specifications and care guidance for the selected item before production.',
    highlights: ['Embroidery & print options', 'Styles and sizes by order', 'Specs confirmed per garment'],
    detailsHeading: 'Options to discuss',
    details: ['Garment style, material, and colour', 'Embroidery or print placement', 'Size mix and quantity'],
  },
  {
    id: 'industrial-workwear',
    division: 'branding',
    title: 'Heavy Industrial Workwear & Reflective PPE',
    category: 'Workwear & visibility apparel',
    image: '/images/branding/apparel-heavyweight-tee.webp',
    alt: 'Workwear garment specimen',
    summary: 'Workwear and visibility garment options scoped to your team and procurement requirements.',
    description:
      'Select workwear such as overalls, coats, or visibility garments. We confirm construction, reflective details, and any requested standards or documentation against the selected item and tender brief.',
    highlights: ['Workwear options', 'Visibility details per item', 'Tender scope confirmed'],
    detailsHeading: 'Options to discuss',
    details: ['Garment and fabric options', 'Visibility features confirmed per item', 'Tender requirements reviewed per bid'],
  },
  {
    id: 'executive-gift-sets',
    division: 'branding',
    title: 'Premium Executive Gift Sets & Drinkware',
    category: 'Gifts & drinkware',
    image: '/images/branding/gift-executive-vip-set.webp',
    alt: 'Executive gift set with notebook and drinkware',
    summary: 'Corporate gift sets assembled from drinkware, stationery, and selected accessories.',
    description:
      'Choose items, branding, and presentation to suit your recipients and budget. Materials, available finishes, and product specifications are confirmed for each selected item.',
    highlights: ['Gift-set selection', 'Branding by product', 'Options confirmed per order'],
    detailsHeading: 'Options to discuss',
    details: ['Drinkware, journals, pens, and accessories', 'Branding methods matched to the product', 'Presentation options scoped to the order'],
  },
  {
    id: 'event-merchandise',
    division: 'branding',
    title: 'Promotional Event Kits & Tender Merchandise',
    category: 'Events & procurement',
    image: '/images/branding/merch-tote-bag.webp',
    alt: 'Promotional tote bag',
    summary: 'Branded event and tender merchandise organized around your audience and delivery plan.',
    description:
      'Build a kit from items such as tote bags, lanyards, umbrellas, and campaign collateral. Quantities, materials, branding positions, and delivery details are confirmed against your brief.',
    highlights: ['Event merchandise', 'Kit selection by brief', 'Delivery plan by order'],
    detailsHeading: 'Options to discuss',
    details: ['Merchandise selection by event or brief', 'Branding choices confirmed per product', 'Delivery plan scoped to the order'],
  },
];

export function ServicesContent({ brand }: { brand: BrandConfig }) {
  const [activeCapability, setActiveCapability] = useState<BrandingCapability | null>(null);

  return (
    <div className="relative">
      {/* ── 1. SERVICES HERO (ASYMMETRICAL SPLIT STAGE) ─────────── */}
      <section className="relative pt-20 pb-16 md:pt-28 md:pb-20 overflow-hidden grad-hero-subtle border-b border-[var(--border)]">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-0 right-1/4 w-[600px] h-[600px] rounded-full bg-[var(--accent)] opacity-[0.05] blur-[150px]" />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, var(--border) 0px, var(--border) 1px, transparent 1px, transparent 48px), repeating-linear-gradient(90deg, var(--border) 0px, var(--border) 1px, transparent 1px, transparent 48px)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-content mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Heading, Subtext, Actions & Production Metrics */}
            <div className="lg:col-span-7 space-y-6">
              <Reveal>
                <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[var(--accent)]/10 border border-[var(--accent)]/25">
                  <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
                  <span className="font-mono text-[11px] font-semibold text-[var(--accent-text)] tracking-widest uppercase">
                    Manufacturing Capabilities & Services
                  </span>
                </div>
              </Reveal>

              <Reveal delay={80}>
                <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-[1.08] text-[var(--text)] tracking-tight font-bold">
                  Corporate apparel, workwear & merch{' '}
                  <span className="grad-text">engineered without compromise.</span>
                </h1>
              </Reveal>

              <Reveal delay={160}>
                <p className="text-base sm:text-lg text-[var(--text-muted)] leading-relaxed max-w-2xl">
                  From corporate apparel and workwear to tender-scale merchandise rollouts. Explore our capabilities, compare fabric options, and plan a product subtotal from published catalog prices before requesting a confirmed quote.
                </p>
              </Reveal>

              <Reveal delay={220}>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a href="#bulk-calculator" className="btn-primary glow-accent px-6 py-3 text-sm font-semibold">
                    Plan Merchandise Budget <span>→</span>
                  </a>
                  <Link
                    href="/catalog/branding/pdf"
                    target="_blank"
                    className="btn-secondary px-5 py-3 text-sm font-semibold flex items-center gap-2 border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--bg-soft)] text-[var(--text)] transition-all shadow-xs"
                  >
                    <span>Download Spec PDF</span>
                    <span className="text-xs text-[var(--accent-text)]">↓</span>
                  </Link>
                  <a href="#capabilities" className="btn-secondary glass-subtle px-5 py-3 text-sm font-medium">
                    Browse Capabilities
                  </a>
                </div>
              </Reveal>

              {/* Manufacturing Metrics Strip */}
              <Reveal delay={280}>
                <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[var(--border)] max-w-xl">
                  <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
                    <span className="block font-mono text-lg sm:text-xl font-bold text-[var(--text)]">Bulk Runs</span>
                    <span className="text-[11px] text-[var(--text-muted)] font-medium leading-tight block">Capacity Scoped to Order</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
                    <span className="block font-mono text-lg sm:text-xl font-bold text-[var(--text)]">14+ Counties</span>
                    <span className="text-[11px] text-[var(--text-muted)] font-medium leading-tight block">Touchline Projects Reached</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
                    <span className="block font-mono text-lg sm:text-xl font-bold text-[var(--text)]">Tender Support</span>
                    <span className="text-[11px] text-[var(--text-muted)] font-medium leading-tight block">Bid-Specific Documentation</span>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Right Column: Visual Technical Specimen Card */}
            <div className="lg:col-span-5">
              <Reveal delay={140}>
                <div className="card-theme rounded-2xl border border-[var(--border)] overflow-hidden shadow-xl p-5 space-y-4 bg-[var(--surface)]">
                  {/* Card Header Spec Tag */}
                  <div className="flex items-center justify-between border-b border-[var(--border)] pb-3 text-xs">
                    <span className="font-mono text-[11px] font-bold text-[var(--accent-text)] tracking-wider">
                      SPEC-APP-001 // NAIROBI PLANT
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 font-mono text-[10px] font-semibold">
                      Production Ready
                    </span>
                  </div>

                  {/* High Res Product Specimen with Technical Badges */}
                  <button
                    type="button"
                    aria-label={`View ${BRANDING_CAPABILITIES[0].title} details`}
                    onClick={() => setActiveCapability(BRANDING_CAPABILITIES[0])}
                    className="relative block w-full rounded-xl overflow-hidden border border-[var(--border)] bg-white p-0 text-left group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-focus)]"
                  >
                    <Image
                      src="/images/branding/apparel-executive-polo.webp"
                      alt="Touchline Executive Corporate Polo Specimen"
                      width={600}
                      height={420}
                      className="w-full h-64 sm:h-72 object-contain"
                      priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

                    {/* Floating Technical Badges */}
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-md border border-white/20 text-white font-mono text-[10px] font-semibold">
                      240 GSM Pique Knit
                    </div>
                    <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-md border border-white/20 text-white font-mono text-[10px] font-semibold">
                      Tajima 12-Needle Embroidery
                    </div>
                    <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-[var(--accent)] text-[var(--accent-ink)] font-mono text-[10px] font-bold">
                      Wash Durability Varies by Method
                    </div>
                  </button>

                  {/* Production Blueprint Specs Breakdown */}
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between text-xs py-1 border-b border-[var(--border)]/60">
                      <span className="text-[var(--text-muted)]">Stitch Density</span>
                      <span className="font-mono font-semibold text-[var(--text)]">11,200 High-Def Stitches</span>
                    </div>
                    <div className="flex items-center justify-between text-xs py-1 border-b border-[var(--border)]/60">
                      <span className="text-[var(--text-muted)]">Dye Chemistry</span>
                      <span className="font-mono font-semibold text-[var(--text)]">Reactive Anti-Bleed Grade 4.5</span>
                    </div>
                    <div className="flex items-center justify-between text-xs py-1">
                      <span className="text-[var(--text-muted)]">Turnaround Target</span>
                      <span className="font-mono font-semibold text-[var(--accent-text)]">3-5 Days Milestone Batch</span>
                    </div>
                  </div>

                  {/* Quick Action Footer */}
                  <div className="pt-2">
                    <a
                      href="#fabric-inspector"
                      className="w-full py-2.5 px-4 rounded-xl bg-[var(--bg-soft)] hover:bg-[var(--accent)]/15 border border-[var(--border)] hover:border-[var(--accent)]/30 text-xs font-semibold text-[var(--text)] flex items-center justify-between transition-colors"
                    >
                      <span>Test Fabric Density in Lab Specifier</span>
                      <span>↓</span>
                    </a>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. STICKY WAYFINDER NAV ──────────────────────────────── */}
      <nav
        aria-label="Branding Services Navigation"
        className="sticky top-[57px] sm:top-[61px] z-30 bg-[var(--bg)]/95 backdrop-blur-xl border-b border-[var(--border)] py-2.5 px-4 sm:px-6 shadow-xs"
      >
        <div className="max-w-content mx-auto flex items-center justify-start md:justify-center gap-2 overflow-x-auto scrollbar-none py-0.5">
          <a
            href="#capabilities"
            className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)] bg-[var(--surface)] hover:bg-[var(--bg-soft)] border border-[var(--border)] transition-all whitespace-nowrap shadow-xs"
          >
            Capabilities
          </a>
          <a
            href="#fabric-inspector"
            className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)] bg-[var(--surface)] hover:bg-[var(--bg-soft)] border border-[var(--border)] transition-all whitespace-nowrap shadow-xs"
          >
            Apparel Specs
          </a>
          <a
            href="#bulk-calculator"
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[var(--accent)] text-[var(--accent-ink)] hover:opacity-90 transition-all whitespace-nowrap shadow-xs"
          >
            Merchandise Budget Planner
          </a>
          <a
            href="#color-fidelity"
            className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)] bg-[var(--surface)] hover:bg-[var(--bg-soft)] border border-[var(--border)] transition-all whitespace-nowrap shadow-xs"
          >
            Color Preview
          </a>
          <a
            href="#turnaround-scheduler"
            className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)] bg-[var(--surface)] hover:bg-[var(--bg-soft)] border border-[var(--border)] transition-all whitespace-nowrap shadow-xs"
          >
            Delivery Scheduler
          </a>
          <a
            href="#methods-guide"
            className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)] bg-[var(--surface)] hover:bg-[var(--bg-soft)] border border-[var(--border)] transition-all whitespace-nowrap shadow-xs"
          >
            Print Methods
          </a>
          <a
            href="#industry-guides"
            className="px-3.5 py-1.5 rounded-full text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)] bg-[var(--surface)] hover:bg-[var(--bg-soft)] border border-[var(--border)] transition-all whitespace-nowrap shadow-xs"
          >
            Sector Guides
          </a>
          <Link
            href="/catalog/branding/pdf"
            target="_blank"
            className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[var(--accent-text)] bg-[var(--accent)]/10 hover:bg-[var(--accent)]/20 border border-[var(--accent)]/30 transition-all whitespace-nowrap shadow-xs flex items-center gap-1"
          >
            <span>Full Catalog PDF</span>
            <span className="text-[10px]">↗</span>
          </Link>
        </div>
      </nav>

      {/* ── 3. VISUAL CAPABILITIES SHOWCASE ──────────────────────── */}
      <section id="capabilities" className="section-py bg-[var(--bg)] scroll-section border-b border-[var(--border)]">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="text-center mb-16">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
                In-House Production Divisions
              </span>
              <h2 className="font-display text-3xl md:text-5xl text-[var(--text)] mb-4">
                Core Branding <span className="grad-text">Specializations</span>
              </h2>
              <p className="text-lead max-w-xl mx-auto">
                Fabricated, printed, and inspected in our Nairobi facility under strict ISO quality standards.
              </p>
            </div>
          </Reveal>

          {/* 4 Pillars with ProjectPhoto slots */}
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {BRANDING_CAPABILITIES.map((capability) => (
              <div
                key={capability.title}
                className="card-theme rounded-[var(--radius-lg)] p-6 border border-[var(--border)] space-y-4 transition-colors hover:border-[var(--accent)]/40"
              >
                <button
                  type="button"
                  aria-label={`View details for ${capability.title}`}
                  aria-haspopup="dialog"
                  onClick={() => setActiveCapability(capability)}
                  className="block w-full cursor-pointer rounded-[var(--radius-md)] p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-focus)]"
                >
                  <ProjectPhoto
                    src={capability.image}
                    alt={capability.alt}
                    division="branding"
                    badge={capability.category}
                    aspect="aspect-square"
                    fit="contain"
                  />
                </button>
                <div className="pt-2">
                  <span className="font-mono text-[10px] text-[var(--accent-text)] uppercase tracking-wider block mb-1">
                    {capability.category}
                  </span>
                  <h3 className="font-display text-xl text-[var(--text)] font-semibold mb-2">
                    {capability.title}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-4">
                    {capability.summary}
                  </p>
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-mono text-[var(--text-muted)]">
                    {capability.highlights.map((highlight) => (
                      <span key={highlight} className="rounded bg-[var(--bg-soft)] px-2 py-0.5">
                        {highlight}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveCapability(capability)}
                    className="mt-4 inline-flex min-h-11 items-center gap-2 p-0 text-sm font-semibold text-[var(--accent-text)] hover:underline"
                  >
                    View product details
                    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path d="M4 10h12m-5-5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {activeCapability && (
            <ProductDetailsDialog
              product={activeCapability}
              onClose={() => setActiveCapability(null)}
            />
          )}

          {/* Full Detailed Grid */}
          <ServicesGrid brand={brand} />
        </div>
      </section>

      {/* ── 4. APPAREL SPECIFICATION GUIDE ───────────────────────── */}
      <section id="fabric-inspector" className="section-py bg-[var(--bg-soft)] scroll-section border-b border-[var(--border)]">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="text-center mb-12">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
                Published product specifications
              </span>
              <h2 className="font-display text-3xl md:text-5xl text-[var(--text)] mb-4">
                Apparel Fabric & <span className="grad-text">GSM Guide</span>
              </h2>
              <p className="text-lead max-w-2xl mx-auto">
                Compare apparel specifications listed in our product catalog. These are product details, not laboratory test results; confirm suitability for your use in a quote.
              </p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <ApparelSpecificationGuide />
          </Reveal>
        </div>
      </section>

      {/* ── 5. MERCHANDISE BUDGET PLANNER ─────────────────────────── */}
      <section id="bulk-calculator" className="section-py bg-[var(--bg)] scroll-section border-b border-[var(--border)]">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="text-center mb-12">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
                Indicative catalog pricing
              </span>
              <h2 className="font-display text-3xl md:text-5xl text-[var(--text)] mb-4">
                <span className="grad-text">Merchandise Budget Planner</span>
              </h2>
              <p className="text-lead max-w-2xl mx-auto">
                Use published catalog unit prices to estimate a product subtotal. Branding, quantity pricing, taxes, and delivery are confirmed in your quote.
              </p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <BrandingBudgetPlanner />
          </Reveal>
        </div>
      </section>

      {/* ── 6. BRAND COLOR PREVIEW ────────────────────────────────── */}
      <section id="color-fidelity" className="section-py bg-[var(--bg-soft)] scroll-section border-b border-[var(--border)]">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="text-center mb-12">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
                Digital mock-up
              </span>
              <h2 className="font-display text-3xl md:text-5xl text-[var(--text)] mb-4">
                Brand Color <span className="grad-text">Preview</span>
              </h2>
              <p className="text-lead max-w-2xl mx-auto">
                Preview a selected color against illustrative material backgrounds. This is not a print proof; request physical approval when accurate color matching matters.
              </p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <BrandColorPreview />
          </Reveal>
        </div>
      </section>

      {/* ── 7. INNOVATIVE FEATURE 4: TURNAROUND & DELIVERY SCHEDULER */}
      <section id="turnaround-scheduler" className="section-py bg-[var(--bg)] scroll-section border-b border-[var(--border)]">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="text-center mb-12">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
                Multi-county Delivery Planning
              </span>
              <h2 className="font-display text-3xl md:text-5xl text-[var(--text)] mb-4">
                Turnaround & <span className="grad-text">County Delivery Scheduler</span>
              </h2>
              <p className="text-lead max-w-2xl mx-auto">
                Select a destination region and batch size for an indicative production and transit timeline. Confirm availability and dates with your quote.
              </p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <TurnaroundDeliveryScheduler />
          </Reveal>
        </div>
      </section>

      {/* ── 8. METHODS COMPARATOR ─────────────────────────────────── */}
      <section id="methods-guide" className="section-py bg-[var(--bg-soft)] scroll-section border-b border-[var(--border)]">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="text-center mb-12">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
                Technical Comparison
              </span>
              <h2 className="font-display text-3xl md:text-4xl text-[var(--text)] mb-4">
                Branding Methods <span className="grad-text">Compared</span>
              </h2>
              <p className="text-lead max-w-xl mx-auto">
                Compare cost level, min order quantities, and best applications across each printing method.
              </p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(Object.keys(METHOD_GUIDES) as BrandingMethod[]).map((methodKey, i) => {
              const method = METHOD_GUIDES[methodKey];
              return (
                <Reveal key={methodKey} delay={i * 80}>
                  <div className="card-theme rounded-[var(--radius-lg)] p-6 h-full border border-[var(--border)] flex flex-col justify-between">
                    <div>
                      <h3 className="font-display text-lg text-[var(--text)] mb-2 font-semibold">
                        {method.name}
                      </h3>
                      <div className="flex items-center gap-2 mb-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-semibold ${
                            method.costLevel === 'Low'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
                              : method.costLevel === 'Medium'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                          }`}
                        >
                          {method.costLevel} Cost
                        </span>
                        <span className="text-xs text-[var(--text-muted)]">{method.turnaround}</span>
                        <span className="text-xs text-[var(--text-muted)] font-mono">MOQ: {method.minQty}</span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mb-3">
                        <strong className="text-[var(--text)]">Best for:</strong> {method.bestFor.join(', ')}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1 pt-3 border-t border-[var(--border)]">
                      {method.climateConsiderations.map((tip) => (
                        <span
                          key={tip}
                          className="text-[9px] text-[var(--accent-text)] bg-[var(--accent)]/10 px-2 py-0.5 rounded-full"
                        >
                          {tip}
                        </span>
                      ))}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 9. SECTOR GUIDES ─────────────────────────────────────── */}
      <section id="industry-guides" className="section-py bg-[var(--bg)] scroll-section border-b border-[var(--border)]">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="text-center mb-12">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
                Industry Solutions
              </span>
              <h2 className="font-display text-3xl md:text-4xl text-[var(--text)] mb-4">
                Tailored for <span className="grad-text">Your Sector</span>
              </h2>
              <p className="text-lead max-w-xl mx-auto">
                Specialized compliance and material specifications for Kenyan commercial and public institutions.
              </p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(['banking', 'ngo', 'retail', 'hospitality', 'manufacturing', 'tech'] as IndustrySector[]).map(
              (sector, i) => {
                const guide = INDUSTRY_GUIDES[sector];
                return (
                  <Reveal key={sector} delay={i * 80}>
                    <div className="card-theme rounded-[var(--radius-lg)] p-6 h-full border border-[var(--border)]">
                      <h3 className="font-display text-lg text-[var(--text)] mb-2 font-semibold">
                        {guide.name}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)] mb-3 line-clamp-2">
                        {guide.keyNeeds.slice(0, 2).join(' • ')}
                      </p>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {guide.recommendedMethods.slice(0, 3).map((m) => (
                          <span
                            key={m}
                            className="px-2 py-0.5 rounded bg-[var(--accent)]/10 text-[var(--accent-text)] text-[9px] font-mono uppercase"
                          >
                            {m.replace(/-/g, ' ')}
                          </span>
                        ))}
                      </div>
                      {guide.complianceNotes && (
                        <p className="text-[10px] text-amber-800 dark:text-amber-300 italic pt-2 border-t border-[var(--border)]">
                          {guide.complianceNotes[0]}
                        </p>
                      )}
                    </div>
                  </Reveal>
                );
              }
            )}
          </div>
        </div>
      </section>

      {/* ── 10. CLIMATE ZONE DETECTOR ────────────────────────────── */}
      <section className="section-py bg-[var(--bg-soft)] border-b border-[var(--border)]">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="text-center mb-12">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
                Climate Adaptation
              </span>
              <h2 className="font-display text-3xl md:text-4xl text-[var(--text)] mb-4">
                Zone-Aware <span className="grad-text">Material Recommendations</span>
              </h2>
              <p className="text-lead max-w-xl mx-auto">
                Kenya&apos;s climate varies from coastal humidity to highland frost. Ensure your inks and fabrics endure.
              </p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <ZoneDetector />
          </Reveal>
        </div>
      </section>

      {/* ── 11. FAST QUOTE DIRECT INGESTION WIDGET ───────────────── */}
      <section className="section-py bg-[var(--bg)] border-b border-[var(--border)]">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="text-center mb-12">
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
                TouchDesk Intake
              </span>
              <h2 className="font-display text-3xl md:text-4xl text-[var(--text)] mb-4">
                Ready for a formal quote? <span className="grad-text">Submit your brief</span>
              </h2>
              <p className="text-lead max-w-xl mx-auto">
                Connect directly to our Nairobi estimation desk for immediate job creation and sample scheduling.
              </p>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <FastQuoteWidget initialBrand="branding" showDivisionSelector={false} />
          </Reveal>
        </div>
      </section>

      {/* ── 12. CROSS SELL & FINAL CTA ────────────────────────────── */}
      <section className="section-py bg-[var(--bg-soft)]">
        <div className="max-w-content mx-auto px-6">
          <CrossSellBanner brand={brand} />
        </div>
      </section>
    </div>
  );
}
