'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { getBrand } from '@/config/brands';
import {
  HOT_PRODUCTS_KE,
  GLOBAL_TRENDS_2026,
  MARKET_DATA,
} from '@/config/branding-knowledge';
import { Logo } from './Logo';
import { Reveal } from './Reveal';
import { ZoneDetector } from './ZoneDetector';
import { BrandingBudgetPlanner } from './BrandingBudgetPlanner';
import { TenderComplianceChecker } from './TenderComplianceChecker';
import { FastQuoteWidget } from './FastQuoteWidget';
import { DivisionHeroShowcase, type HeroSlide } from './DivisionHeroShowcase';
import { ProductDetailsDialog, type ProductDetails } from './ProductDetailsDialog';

const brand = getBrand('branding');

const BRANDING_HOME_PRODUCTS: ProductDetails[] = [
  {
    id: 'apparel-uniforms',
    division: 'branding',
    title: 'Apparel & Uniforms',
    category: 'Apparel & textiles',
    image: '/images/branding/apparel-executive-polo.webp',
    alt: 'Corporate apparel and uniform example',
    description:
      'Choose garment styles, colours, size ranges, and branding placement for staff apparel or uniforms.',
    detailsHeading: 'Options to discuss',
    details: ['Garment and fabric options', 'Screen printing, embroidery, or transfer methods', 'Size mix, artwork, and order quantity'],
  },
  {
    id: 'executive-gifts-drinkware',
    division: 'branding',
    title: 'Executive Gifts & Drinkware',
    category: 'Corporate hard goods',
    image: '/images/branding/gift-executive-vip-set.webp',
    alt: 'Executive gift set and drinkware example',
    description:
      'Explore drinkware, notebooks, pens, and accessories, with branding and presentation selected for each item.',
    detailsHeading: 'Options to discuss',
    details: ['Product selection and materials', 'Engraving, print, or debossing options', 'Presentation and quantity requirements'],
  },
  {
    id: 'delegate-bags-totes',
    division: 'branding',
    title: 'Delegate Bags & Totes',
    category: 'Conference & merchandise',
    image: '/images/branding/catalog/bag-024.webp',
    alt: 'Delegate bag and tote example',
    description:
      'Plan branded bags and accessories for conferences, events, and staff use. Construction, branding, and capacity vary by product.',
    detailsHeading: 'Options to discuss',
    details: ['Bag style and material', 'Handle, reinforcement, and capacity options', 'Print finish, artwork, and quantity'],
  },
  {
    id: 'tender-procurement',
    division: 'branding',
    title: 'Tender-Scale Procurement',
    category: 'Institutional tenders',
    image: '/images/branding/apparel-staff-uniform.webp',
    alt: 'Staff uniform procurement example',
    description:
      'Coordinate uniform and merchandise requests against tender requirements, with quantities, documentation, and delivery scoped per bid.',
    detailsHeading: 'Options to discuss',
    details: ['Tender requirements and product specifications', 'Quality checks and required documentation', 'Quantity, delivery plan, and locations'],
  },
];

const BRANDING_HERO_SLIDES: HeroSlide[] = [
  {
    image: '/images/branding/apparel-executive-polo.webp',
    title: 'Executive Piqué Polo',
    category: 'Corporate Staff Uniform',
    badge: 'Fabric weight confirmed per style',
    specs: 'Piqué knit; garment construction confirmed per style',
    floatingChipTop: { text: 'Computerized Embroidery' },
    floatingCardBottom: {
      tag: 'EMBROIDERY OPTIONS',
      headline: 'Custom Crest Branding',
      detail: 'Finish depends on garment, thread, and care',
    },
    statPill: 'Garment details confirmed per style',
  },
  {
    image: '/images/branding/gift-executive-vip-set.webp',
    title: 'Executive VIP Onboarding Set',
    category: 'VIP Corporate Gifting',
    badge: 'Boardroom Collection',
    specs: 'Journal, drinkware, and pen options selected to brief',
    floatingChipTop: { text: 'Presentation options available' },
    floatingCardBottom: {
      tag: 'CUSTOM BRANDING OPTIONS',
      headline: 'Engraved or Debossed Marks',
      detail: 'Materials and finishes confirmed per product',
    },
    statPill: 'Lead time confirmed per order',
  },
  {
    image: '/images/branding/gift-tech-hydration-set.webp',
    title: 'Modern Tech & Hydration Kit',
    category: 'Executive Lifestyle & Desk',
    badge: 'Product specifications confirmed per item',
    specs: 'Drinkware and tech gift options selected to brief',
    floatingChipTop: { text: 'Options matched to your brief' },
    floatingCardBottom: {
      tag: 'PERSONALIZED FINISH OPTIONS',
      headline: 'Branding method matched to product',
      detail: 'Material and performance specifications confirmed per item',
    },
    statPill: 'Specifications confirmed per product',
  },
  {
    image: '/images/branding/apparel-staff-uniform.webp',
    title: 'Tender-Scale Staff & Industrial Apparel',
    category: 'Institutional Procurement',
    badge: 'Workwear options',
    specs: 'Fabric and visibility details confirmed per order',
    floatingChipTop: { text: 'Tender documentation scoped per bid' },
    floatingCardBottom: {
      tag: 'TENDER FULFILLMENT',
      headline: 'Bulk Orders & Staggered Delivery',
      detail: 'Quality checks and delivery plans scoped per project',
    },
    statPill: 'Delivery plan confirmed per order',
  },
];

/* ------------------------------------------------------------------ */
/* Data Definitions                                                   */
/* ------------------------------------------------------------------ */

const BRANDING_STEPS = [
  {
    num: '01',
    title: 'Raw Material Selection',
    desc: 'Materials and product specifications are selected for the intended use and confirmed per order.',
  },
  {
    num: '02',
    title: 'Artwork Preparation',
    desc: 'Artwork is prepared for the selected method; digitization and color separation needs depend on the design.',
  },
  {
    num: '03',
    title: 'Precision Production',
    desc: 'Embroidery, screen printing, and transfer options are matched to the selected garment and artwork.',
  },
  {
    num: '04',
    title: 'Final Quality Check',
    desc: 'Inspection and dispatch documentation are agreed as part of the order scope.',
  },
];

const COMPARISON_DATA = [
  {
    method: 'Screen Printing',
    serviceName: 'Screen Printing',
    bestFor: 'T-shirts, tote bags, and flat textiles in large batches',
    durability: 'Depends on fabric, ink, and care; request a sample test',
    cost: 'Quoted by garment, artwork, and quantity',
    turnaround: 'Confirmed per order',
    minQty: 'Minimum confirmed per product',
    colorLimit: 'Color capacity confirmed with artwork',
    technique: 'A screen transfers ink onto suitable fabric; ink and color setup are confirmed for the artwork.',
  },
  {
    method: 'Computerized Embroidery',
    serviceName: 'Embroidery',
    bestFor: 'Executive polos, caps, corporate fleece jackets, and uniform crests',
    durability: 'Depends on thread, garment, and care',
    cost: 'Quoted by garment, artwork, and stitch detail',
    turnaround: 'Confirmed per order',
    minQty: 'Minimum confirmed per product',
    colorLimit: 'Thread palette confirmed per design',
    technique: 'Decorative stitching is applied to suitable garments; stitch density and thread choices depend on the design.',
  },
  {
    method: 'Direct-to-Film (DTF)',
    serviceName: 'Direct-to-Film (DTF)',
    bestFor: 'Full-color photographic graphics, complex gradients, and dark fabrics',
    durability: 'Depends on transfer, fabric, and care',
    cost: 'Quoted by garment, artwork, and quantity',
    turnaround: 'Confirmed per order',
    minQty: 'Minimum confirmed per product',
    colorLimit: 'Full-color options confirmed from artwork',
    technique: 'A printed transfer is heat-applied to compatible garments; suitability is confirmed per product.',
  },
  {
    method: 'Dye Sublimation',
    serviceName: 'Sublimation',
    bestFor: 'Sportswear, cycling jerseys, performance dri-fit, and flags',
    durability: 'Depends on fabric blend and care',
    cost: 'Quoted by garment, artwork, and quantity',
    turnaround: 'Confirmed per order',
    minQty: 'Minimum confirmed per product',
    colorLimit: 'Coverage and color confirmed per fabric',
    technique: 'Best suited to polyester-rich textiles; fabric suitability is confirmed per garment.',
  },
];

export function BrandingHome() {
  const [activeComparison, setActiveComparison] = useState(0);
  const [heroIdx, setHeroIdx] = useState(0);
  const [activeToolTab, setActiveToolTab] = useState<'planner' | 'tender'>('planner');
  const [activeProductDetail, setActiveProductDetail] = useState<ProductDetails | null>(null);
  const selectedMethod = COMPARISON_DATA[activeComparison];
  const methodQuoteHref = `/book?brand=branding&service=${encodeURIComponent(selectedMethod.serviceName)}&source=branding-method-guide&brief=${encodeURIComponent(
    `I am considering ${selectedMethod.method}. Please confirm suitability for my product, artwork, quantity, intended use, and care needs, then provide an itemized quote.`
  )}`;

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    let timer: ReturnType<typeof setInterval> | null = null;

    const syncSlideTimer = () => {
      if (desktopQuery.matches && timer === null) {
        timer = setInterval(
          () => setHeroIdx((index) => (index + 1) % BRANDING_HERO_SLIDES.length),
          4500
        );
      } else if (!desktopQuery.matches && timer !== null) {
        clearInterval(timer);
        timer = null;
      }
    };

    syncSlideTimer();
    desktopQuery.addEventListener('change', syncSlideTimer);
    return () => {
      if (timer !== null) clearInterval(timer);
      desktopQuery.removeEventListener('change', syncSlideTimer);
    };
  }, []);

  return (
    <div className="relative">
      {/* ── 1. BRANDING HERO — Awards-style full-bleed split ── */}
      <section className="relative h-auto min-h-[600px] max-h-[900px] lg:h-[calc(100vh-71px)] flex overflow-hidden border-b border-white/10">
        {/* LEFT PANEL — Dark text, Amber glow, left-justified copy */}
        <div className="relative z-10 flex flex-col justify-center w-full lg:w-1/2 bg-[#090b0e] px-8 sm:px-14 lg:px-16 xl:px-20 py-10 shrink-0">
          {/* Ambient amber glow */}
          <div className="absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-[#c8960c] opacity-[0.10] blur-[130px] pointer-events-none" />
          {/* Blueprint grid */}
          <div
            className="absolute inset-0 opacity-[0.04] pointer-events-none"
            style={{ backgroundImage: 'repeating-linear-gradient(0deg,#fff 0,#fff 1px,transparent 1px,transparent 48px),repeating-linear-gradient(90deg,#fff 0,#fff 1px,transparent 1px,transparent 48px)' }}
          />

          <div className="relative z-10 max-w-lg">
            <Reveal>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c8960c] animate-pulse" />
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#d4a017] font-semibold">
                  Touchline Branding · Division 01
                </span>
              </span>

              <h1 className="font-display text-[2.6rem] sm:text-5xl lg:text-[3.4rem] xl:text-[3.8rem] leading-[0.95] tracking-tight text-white mb-4 text-balance">
                Put your brand<br />
                in their{' '}
                <span className="bg-gradient-to-r from-[#c8960c] via-[#d4a017] to-[#e6af2e] bg-clip-text text-transparent">
                  hands.
                </span>
              </h1>
            </Reveal>

            <Reveal delay={100}>
              <p className="text-sm sm:text-base text-neutral-400 leading-relaxed mb-2 max-w-md">
                Bidhaa zinazobeba jina lako kwa uzuri.
              </p>
              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed mb-8 max-w-md">
                Executive embroidered uniforms, corporate gift kits, and tender-scale apparel rollouts — sourced, branded, inspected, and delivered to projects in 14+ counties. One team from sourcing through delivery.
              </p>
            </Reveal>

            <Reveal delay={180}>
              <div className="flex flex-wrap gap-3 mb-10">
                <Link
                  href="/book?brand=branding"
                  className="inline-flex min-h-11 items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold text-[#090b0e] bg-[#c8960c] hover:bg-[#d4a017] shadow-lg shadow-[#c8960c]/30 transition-all"
                >
                  Request Branding Quote
                </Link>
                <Link
                  href="/find-solution?brand=branding"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/20 px-5 py-3 text-sm font-medium text-white transition-colors hover:border-white/40 hover:bg-white/5"
                >
                  Help me choose
                </Link>
                <a
                  href="#methods"
                  className="inline-flex min-h-11 items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium bg-transparent text-white border border-white/20 hover:border-white/40 hover:bg-white/5 transition-all"
                >
                  Compare Print Methods
                </a>
              </div>
            </Reveal>

            <Reveal delay={240} className="w-full lg:hidden">
              <DivisionHeroShowcase
                division="branding"
                accentColor="#c8960c"
                glowColor="#e6af2e"
                slides={BRANDING_HERO_SLIDES}
              />
            </Reveal>

            <Reveal delay={260}>
              <div className="grid keep-cols grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 pt-6 border-t border-white/10">
                <div>
                  <div className="font-display text-2xl sm:text-3xl text-[#d4a017] font-bold">14+</div>
                  <div className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider mt-0.5">Counties Reached</div>
                </div>
                <div>
                  <div className="font-display text-2xl sm:text-3xl text-[#d4a017] font-bold">500+</div>
                  <div className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider mt-0.5">Items Sourced</div>
                </div>
                <div>
                  <div className="font-display text-2xl sm:text-3xl text-[#d4a017] font-bold">Quoted</div>
                  <div className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider mt-0.5">Project Lead Times</div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* RIGHT PANEL — Full-bleed auto-cycling photo (Awards-style, no glass frame) */}
        <div className="hidden lg:block relative w-1/2 shrink-0 overflow-hidden bg-black">
          {BRANDING_HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.image}
              aria-hidden={idx !== heroIdx}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${idx === heroIdx ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
            >
              <Image src={slide.image} alt={slide.title} fill className="object-cover" sizes="50vw" priority={idx === 0} />
              {/* Gradient scrim for text legibility at bottom */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              {/* Slide info overlay */}
              <div className="absolute bottom-8 left-8 right-8 z-20">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 mb-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#c8960c] animate-ping" />
                  <span className="font-mono text-[10px] text-[#d4a017] uppercase tracking-widest font-semibold">{slide.badge}</span>
                </div>
                <div className="text-white font-display text-xl font-bold leading-tight mb-1">{slide.title}</div>
                <div className="text-neutral-400 text-xs font-mono">{slide.specs}</div>
              </div>
            </div>
          ))}
          {/* Dot indicators */}
          <div className="absolute top-6 right-6 z-20 flex flex-col gap-2">
            {BRANDING_HERO_SLIDES.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setHeroIdx(idx)}
                aria-label={`Show slide ${idx + 1}`}
                aria-pressed={idx === heroIdx}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full"
              >
                <span
                  aria-hidden="true"
                  className={`block w-1.5 rounded-full transition-all duration-300 ${idx === heroIdx ? 'h-6 bg-[#c8960c]' : 'h-1.5 bg-white/30 hover:bg-white/60'}`}
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── 2. QUICK TOOLBAR WAYFINDER (Modern Pill Rail) ───────── */}
      <nav
        aria-label="Branding section navigation"
        className="bg-[var(--bg)]/95 border-b border-[var(--border)] py-2.5 sticky top-[117px] lg:top-[71px] z-30 backdrop-blur-xl shadow-xs"
      >
        <div className="max-w-content mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-0.5">
            {[
              { href: '#services', label: 'Sourcing Domains' },
              { href: '#pipeline', label: 'Production Pipeline' },
              { href: '#methods', label: 'Print Methods' },
              { href: '#roi-calculator', label: 'Merchandise Planner' },
              {
                href: '#roi-calculator',
                label: 'Tender Checklist',
              },
            ].map(({ href, label }) => (
              <a
                key={label}
                href={href}
                onClick={
                  label === 'Tender Checklist'
                    ? () => setActiveToolTab('tender')
                    : label === 'Merchandise Planner'
                      ? () => setActiveToolTab('planner')
                      : undefined
                }
                className="inline-flex min-h-11 items-center px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all shadow-xs text-[var(--text-muted)] hover:text-[var(--text)] bg-[var(--surface)] hover:bg-[var(--bg-soft)] border border-[var(--border)]"
              >
                {label}
              </a>
            ))}
            <Link
              href="/catalog/branding/pdf"
              target="_blank"
              className="inline-flex min-h-11 items-center px-3.5 py-1.5 rounded-full text-xs font-semibold text-[var(--accent-text)] bg-[#c8960c]/10 hover:bg-[#c8960c]/20 border border-[#c8960c]/30 transition-all whitespace-nowrap shadow-xs flex items-center gap-1 ml-auto"
            >
              <span>Full Catalog PDF</span>
              <span className="text-[10px]">↗</span>
            </Link>
            <Link
              href="#fast-quote"
              className="inline-flex min-h-11 items-center px-3.5 py-1.5 rounded-full text-xs font-semibold text-[var(--accent-text)] hover:bg-[#c8960c]/10 border border-[#c8960c]/20 transition-colors whitespace-nowrap"
            >
              Quick Quote
            </Link>
          </div>
        </div>
      </nav>

      {/* ── 3. FOUR CORE SOURCING DOMAINS & WORK TAB GATEWAY ──────── */}
      <section id="services" className="section-py bg-[var(--bg)] border-b border-[var(--border)] scroll-section !scroll-mt-44 lg:!scroll-mt-32">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="grid gap-4 md:grid-cols-2 md:items-end mb-10">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
                  Sourcing &amp; Manufacturing
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[var(--text)] text-balance">
                  What We Source &amp; Brand
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed max-w-xl md:justify-self-end">
                Product sourcing, branding, quality checks, and delivery are scoped to each order.
              </p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Domain 1: Apparel */}
            <Reveal delay={80}>
              <div className="card-surface rounded-[var(--radius-lg)] p-6 sm:p-8 border border-[var(--border)] hover:border-[#c8960c]/40 transition-all flex flex-col justify-between h-full shadow-xs">
                <div>
                  <button
                    type="button"
                    aria-label="View Apparel & Uniforms details"
                    onClick={() => setActiveProductDetail(BRANDING_HOME_PRODUCTS[0])}
                    className="relative mb-6 block aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/10 bg-white p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c8960c]"
                  >
                    <Image
                      src="/images/branding/apparel-executive-polo.webp"
                      alt="Apparel & Uniforms"
                      fill
                      className="object-contain"
                      sizes="(max-width: 768px) 100vw, 550px"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-black/80 text-white backdrop-blur-xs">
                      Apparel &amp; Textiles
                    </div>
                    <span className="absolute bottom-3 right-3 rounded bg-black/75 px-2 py-1 font-mono text-[9px] uppercase tracking-wide text-white">
                      View details
                    </span>
                  </button>
                  <h3 className="font-display text-2xl text-[var(--text)] mb-3">Apparel &amp; Uniforms</h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-6">
                    Executive polos, staff overalls, cotton tees, and hoodies. Fabric, fit, and care guidance vary by style.
                  </p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {['Screen Printing', 'Computerized Embroidery', 'Direct-to-Film (DTF)', 'All-Over Sublimation'].map((spec) => (
                      <span key={spec} className="text-xs font-mono px-2.5 py-1 rounded bg-[var(--bg-soft)] text-[var(--text)] border border-[var(--border)]">
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Domain 2: Hard Goods & Gifts */}
            <Reveal delay={160}>
              <div className="card-surface rounded-[var(--radius-lg)] p-6 sm:p-8 border border-[var(--border)] hover:border-[#c8960c]/40 transition-all flex flex-col justify-between h-full shadow-xs">
                <div>
                  <button
                    type="button"
                    aria-label="View Executive Gifts & Drinkware details"
                    onClick={() => setActiveProductDetail(BRANDING_HOME_PRODUCTS[1])}
                    className="relative mb-6 block aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/10 bg-white p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c8960c]"
                  >
                    <Image
                      src="/images/branding/gift-executive-vip-set.webp"
                      alt="Executive Gifts & Drinkware"
                      fill
                      className="object-contain"
                      sizes="(max-width: 768px) 100vw, 550px"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-black/80 text-white backdrop-blur-xs">
                      Corporate Hard Goods
                    </div>
                    <span className="absolute bottom-3 right-3 rounded bg-black/75 px-2 py-1 font-mono text-[9px] uppercase tracking-wide text-white">
                      View details
                    </span>
                  </button>
                  <h3 className="font-display text-2xl text-[var(--text)] mb-3">Executive Gifts &amp; Drinkware</h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-6">
                    Drinkware, notebooks, engraved pens, and tech accessories. Available materials and specifications vary by item.
                  </p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {['UV Full-Color Print', 'Precision Laser Engraving', 'Pad Printing', 'Debossed Leatherette'].map((spec) => (
                      <span key={spec} className="text-xs font-mono px-2.5 py-1 rounded bg-[var(--bg-soft)] text-[var(--text)] border border-[var(--border)]">
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Domain 3: Bags & Accessories */}
            <Reveal delay={240}>
              <div className="card-surface rounded-[var(--radius-lg)] p-6 sm:p-8 border border-[var(--border)] hover:border-[#c8960c]/40 transition-all flex flex-col justify-between h-full shadow-xs">
                <div>
                  <button
                    type="button"
                    aria-label="View Delegate Bags & Totes details"
                    onClick={() => setActiveProductDetail(BRANDING_HOME_PRODUCTS[2])}
                    className="relative mb-6 block aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/10 bg-white p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c8960c]"
                  >
                    <Image
                      src="/images/branding/catalog/bag-024.webp"
                      alt="Delegate Bags & Totes"
                      fill
                      className="object-contain"
                      sizes="(max-width: 768px) 100vw, 550px"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-black/80 text-white backdrop-blur-xs">
                      Conference &amp; Merch
                    </div>
                    <span className="absolute bottom-3 right-3 rounded bg-black/75 px-2 py-1 font-mono text-[9px] uppercase tracking-wide text-white">
                      View details
                    </span>
                  </button>
                  <h3 className="font-display text-2xl text-[var(--text)] mb-3">Delegate Bags &amp; Totes</h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-6">
                    Canvas totes, document folders, and conference backpacks. Material, construction, and capacity are confirmed per product.
                  </p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {['Canvas options by order', 'Handle and reinforcement options', 'Print finish confirmed per design'].map((spec) => (
                      <span key={spec} className="text-xs font-mono px-2.5 py-1 rounded bg-[var(--bg-soft)] text-[var(--text)] border border-[var(--border)]">
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Domain 4: Institutional Tenders */}
            <Reveal delay={320}>
              <div className="card-surface rounded-[var(--radius-lg)] p-6 sm:p-8 border border-[var(--border)] hover:border-[#c8960c]/40 transition-all flex flex-col justify-between h-full shadow-xs">
                <div>
                  <button
                    type="button"
                    aria-label="View Tender-Scale Procurement details"
                    onClick={() => setActiveProductDetail(BRANDING_HOME_PRODUCTS[3])}
                    className="relative mb-6 block aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/10 bg-white p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c8960c]"
                  >
                    <Image
                      src="/images/branding/apparel-staff-uniform.webp"
                      alt="Tender-Scale Procurement"
                      fill
                      className="object-contain"
                      sizes="(max-width: 768px) 100vw, 550px"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-black/80 text-white backdrop-blur-xs">
                      Institutional Tenders
                    </div>
                    <span className="absolute bottom-3 right-3 rounded bg-black/75 px-2 py-1 font-mono text-[9px] uppercase tracking-wide text-white">
                      View details
                    </span>
                  </button>
                  <h3 className="font-display text-2xl text-[var(--text)] mb-3">Tender-Scale Procurement</h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-6">
                    Uniform and supply requests for County Governments, NGOs, financial institutions, and multi-county campaigns; quantities and delivery plans are scoped per bid.
                  </p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {['Tender-specific documentation', 'Product specifications', 'Quality checks by order', 'Delivery plan by order'].map((spec) => (
                      <span key={spec} className="text-xs font-mono px-2.5 py-1 rounded bg-[var(--bg-soft)] text-[var(--text)] border border-[var(--border)]">
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          {/* ── High-Impact Gateway to Work Tab & Catalog PDF ───────────── */}
          <Reveal delay={200}>
            <div className="p-8 rounded-2xl bg-gradient-to-r from-neutral-900 via-neutral-900 to-neutral-800 text-white border border-[#c8960c]/30 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c8960c]/20 text-[#d4a017] font-mono text-xs uppercase tracking-widest font-semibold mb-3">
                  71 Verified Merchandise Items in Work Tab
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2">
                  Browse Merchandise &amp; Past Work
                </h3>
                <p className="text-sm text-neutral-300 max-w-2xl leading-relaxed">
                  Browse our complete merchandise archive with live SKU search, category filters, and high-resolution photo plates inside the dedicated Work tab.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/portfolio?brand=branding"
                  className="px-6 py-3 rounded-xl bg-[#c8960c] hover:bg-[#d4a017] text-neutral-950 font-bold text-sm shadow-md transition-all flex items-center gap-2"
                >
                  <span>Browse Products &amp; Work</span>
                  <span>→</span>
                </Link>
                <Link
                  href="/catalog/branding/pdf"
                  target="_blank"
                  className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm border border-white/20 transition-all flex items-center gap-2"
                >
                  <span>Download Catalog PDF</span>
                  <span>↗</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── 4. PRODUCTION PIPELINE STEPS ──────────────────────────── */}
      <section id="pipeline" className="section-py bg-[var(--bg-soft)] border-b border-[var(--border)] scroll-section !scroll-mt-44 lg:!scroll-mt-32">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="grid gap-4 md:grid-cols-2 md:items-end mb-10">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2">
                  Production Process
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[var(--text)] text-balance">
                  How We Manufacture
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl md:justify-self-end">
                From material checks and artwork preparation through production and final quality review.
              </p>
            </div>
          </Reveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {BRANDING_STEPS.map((step, i) => (
              <Reveal key={step.num} delay={i * 80}>
                <div className="card-surface p-6 sm:p-8 rounded-[var(--radius-lg)] border border-[var(--border)] h-full flex flex-col justify-between">
                  <div>
                    <span className="font-display text-4xl text-[var(--accent-text)]/30 block mb-4">
                      {step.num}
                    </span>
                    <h3 className="font-display text-xl text-[var(--text)] mb-3">{step.title}</h3>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. PRINT & EMBROIDERY METHODS COMPARISON ──────────────── */}
      <section id="methods" className="section-py bg-[var(--bg)] border-b border-[var(--border)] scroll-section !scroll-mt-44 lg:!scroll-mt-32">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="grid gap-4 md:grid-cols-2 md:items-end mb-10">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2">
                  Print &amp; Embroidery Guide
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[var(--text)] text-balance">
                  Select Your Method
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl md:justify-self-end">
                Compare common applications and finish considerations, then confirm order details with your quote.
              </p>
            </div>
          </Reveal>

          {/* Method selector tabs */}
          <div
            role="group"
            aria-label="Select a branding method"
            className="flex flex-wrap justify-center gap-2 mb-10"
          >
            {COMPARISON_DATA.map((item, idx) => (
              <button
                key={item.method}
                type="button"
                onClick={() => setActiveComparison(idx)}
                aria-pressed={activeComparison === idx}
                className={`inline-flex min-h-11 items-center justify-center px-4 py-2 rounded-full text-xs font-mono tracking-wider uppercase transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-focus)] ${
                  activeComparison === idx
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold shadow-md'
                    : 'bg-[var(--surface)] text-[var(--text-muted)] border border-[var(--border)] hover:border-[var(--accent)]'
                }`}
              >
                {item.method}
              </button>
            ))}
          </div>

          {/* Active method display card */}
          <div className="card-surface rounded-[var(--radius-lg)] p-8 sm:p-12 border border-[var(--border)] max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-[var(--border)] gap-4">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)]">
                  Selected Production Method
                </span>
                <h3 className="font-display text-3xl text-[var(--text)] mt-1">
                  {COMPARISON_DATA[activeComparison].method}
                </h3>
              </div>
              <div className="flex flex-wrap gap-2 md:justify-end">
                <span className="font-mono text-xs text-[var(--text-muted)] bg-[var(--bg-soft)] px-3 py-1.5 rounded-full border border-[var(--border)]">
                  {COMPARISON_DATA[activeComparison].minQty}
                </span>
                <span className="font-mono text-xs text-[var(--text-muted)] bg-[var(--bg-soft)] px-3 py-1.5 rounded-full border border-[var(--border)]">
                  {COMPARISON_DATA[activeComparison].cost}
                </span>
              </div>
            </div>

            <p className="text-base text-[var(--text)] leading-relaxed mb-8">
              {COMPARISON_DATA[activeComparison].technique}
            </p>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <span className="text-xs font-mono text-[var(--text-muted)] block mb-1">BEST APPLICATION</span>
                <span className="text-sm font-semibold text-[var(--text)]">
                  {COMPARISON_DATA[activeComparison].bestFor}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <span className="text-xs font-mono text-[var(--text-muted)] block mb-1">FINISH &amp; CARE</span>
                <span className="text-sm font-semibold text-[var(--text)]">
                  {COMPARISON_DATA[activeComparison].durability}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <span className="text-xs font-mono text-[var(--text-muted)] block mb-1">ORDER TIMING</span>
                <span className="text-sm font-semibold text-[var(--text)]">
                  {COMPARISON_DATA[activeComparison].turnaround}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <span className="text-xs font-mono text-[var(--text-muted)] block mb-1">COLOR PALETTE</span>
                <span className="text-sm font-semibold text-[var(--text)]">
                  {COMPARISON_DATA[activeComparison].colorLimit}
                </span>
              </div>
            </div>
            <p className="mt-6 text-xs text-[var(--text-muted)]">
              Minimums, costs, lead times, and finish suitability depend on product, artwork, quantity, and availability; confirm them in your quote.
            </p>
            <Link
              href={methodQuoteHref}
              className="btn-primary mt-5 inline-flex min-h-11 items-center justify-center px-5 py-2.5 text-sm font-semibold"
            >
              Request a quote for {selectedMethod.method}
            </Link>
          </div>
        </div>
      </section>

      {/* ── 6. PROCUREMENT TOOLS: MERCHANDISE PLANNER & TENDER CHECKLIST ─────── */}
      <section id="roi-calculator" className="section-py bg-[var(--bg-soft)] border-b border-[var(--border)] scroll-section !scroll-mt-44 lg:!scroll-mt-32">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <Reveal>
            <div className="grid gap-4 md:grid-cols-2 md:items-end mb-10">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
                  Procurement Tools
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[var(--text)] font-bold text-balance">
                  Interactive Decision Tools
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl md:justify-self-end">
                Plan a merchandise subtotal from listed catalog prices, or review common tender items against the current bid documents.
              </p>
            </div>
          </Reveal>

          {/* Tool Switcher Tabs */}
          <div className="flex justify-center mb-8">
            <div
              role="group"
              aria-label="Choose a procurement tool"
              className="grid w-full max-w-xl grid-cols-1 gap-2 p-1.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs sm:inline-grid sm:grid-cols-2 sm:w-auto"
            >
              <button
                onClick={() => setActiveToolTab('planner')}
                aria-pressed={activeToolTab === 'planner'}
                className={`inline-flex min-h-11 items-center justify-center px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-center transition-all ${
                  activeToolTab === 'planner'
                    ? 'border border-[#c8960c] bg-[#c8960c] text-neutral-950 font-bold shadow-md'
                    : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:border-[#c8960c]/50 hover:text-[var(--text)]'
                }`}
              >
                Merchandise Budget Planner
              </button>
              <button
                onClick={() => setActiveToolTab('tender')}
                aria-pressed={activeToolTab === 'tender'}
                className={`inline-flex min-h-11 items-center justify-center px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-center transition-all ${
                  activeToolTab === 'tender'
                    ? 'border border-[#c8960c] bg-[#c8960c] text-neutral-950 font-bold shadow-md'
                    : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:border-[#c8960c]/50 hover:text-[var(--text)]'
                }`}
              >
                Tender Readiness Checklist
              </button>
            </div>
          </div>

          <div>
            {activeToolTab === 'planner' ? (
              <BrandingBudgetPlanner />
            ) : (
              <TenderComplianceChecker />
            )}
          </div>
        </div>
      </section>

      {/* ── 7. KENYA CLIMATE ZONE SELECTOR ────────────────────────── */}
      <section id="climate-zones" className="section-py bg-[var(--bg)] border-b border-[var(--border)] scroll-section !scroll-mt-44 lg:!scroll-mt-32">
        <div className="max-w-content mx-auto px-6">
          <div className="mb-8 max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
              Climate-aware merchandise
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-[var(--text)] text-balance mb-3">
              Choose products built for local conditions
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              See how heat, humidity, rain, and everyday wear can affect branded apparel, gifts, and finishes.
            </p>
          </div>
          <ZoneDetector />
        </div>
      </section>

      {/* ── 8. FAST QUOTE WIDGET ──────────────────────────────────── */}
      <section id="fast-quote" className="section-py !scroll-mt-44 lg:!scroll-mt-32 bg-[var(--bg-soft)] border-b border-[var(--border)] scroll-section">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="grid gap-4 md:grid-cols-2 md:items-end mb-10">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2">
                  Quick Quote Request
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[var(--text)] text-balance">
                  Tell Us What You Need
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl md:justify-self-end">
                Share a few project details and our team will follow up to confirm the right branding method and pricing.
              </p>
            </div>
          </Reveal>
          <div className="max-w-3xl mx-auto">
            <FastQuoteWidget initialBrand="branding" showDivisionSelector={false} />
          </div>
        </div>
      </section>

      {activeProductDetail && (
        <ProductDetailsDialog
          product={activeProductDetail}
          onClose={() => setActiveProductDetail(null)}
        />
      )}
    </div>
  );
}
