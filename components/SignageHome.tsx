'use client';

import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import {
  HOT_PRODUCTS_KE,
  GLOBAL_TRENDS_2026,
  MARKET_DATA,
  WAYFINDING_STANDARDS,
  VEHICLE_BRANDING_PRICING,
  SIGNAGE_TYPES,
} from '@/config/signage-knowledge';
import { Logo } from './Logo';
import { Reveal } from './Reveal';
import { ProjectPhoto } from './ProjectPhoto';
import { FastQuoteWidget } from './FastQuoteWidget';
import { SignageZoneDetector } from './SignageZoneDetector';
import { DivisionHeroShowcase, HeroSlide } from './DivisionHeroShowcase';
import { ProductDetailsDialog, type ProductDetails } from './ProductDetailsDialog';

const SIGNAGE_HERO_SLIDES: HeroSlide[] = [
  {
    image: '/images/signage/3d-channel-letters.webp',
    title: '3D Illuminated Channel Letters',
    category: 'Commercial Facade Architecture',
    badge: 'Flagship Commercial',
    specs: '0.8-1.2mm SS304 Returns · 3mm Diffusing Acrylic Face',
    floatingChipTop: { text: 'LED module options specified per project' },
    floatingCardBottom: {
      tag: 'CNC FIBER LASER CUTTING',
      headline: 'Architectural Channel Letters',
      detail: 'Site permit requirements assessed per project',
    },
    statPill: 'Component ratings confirmed per specification',
  },
  {
    image: '/images/signage/architectural-fabric-lightbox.webp',
    title: 'Architectural Fabric & LED Lightbox',
    category: 'Storefront & Interior Fascia',
    badge: 'Tension Fabric (SEG)',
    specs: 'Heavy Anodized Extrusion · Uniform Edge-to-Edge Backlight',
    floatingChipTop: { text: 'Silicone Edge Tension Graphic' },
    floatingCardBottom: {
      tag: 'SEAMLESS LUMINANCE',
      headline: 'Ultra-Slim LED Lightbox Fascia',
      detail: 'Quick-Access Modular Front Face System',
    },
    statPill: 'Lighting options by specification',
  },
  {
    image: '/images/signage/highway-monolith-pylon.webp',
    title: 'Highway Pylon & Monolith Totem',
    category: 'Structural Landmark',
    badge: 'High-Rise Highway',
    specs: 'Galvanized Structural Steel Chassis · 4mm ACP Cladding',
    floatingChipTop: { text: 'Wind-load design scoped to site' },
    floatingCardBottom: {
      tag: 'STRUCTURAL STEEL CHASSIS',
      headline: 'Freestanding Entry Monolith',
      detail: 'Viewing distance assessed for each location',
    },
    statPill: 'Engineered Base',
  },
  {
    image: '/images/signage/3d-acrylic-facade.webp',
    title: 'Commercial Fleet & Vehicle Wraps',
    category: 'Transit Media at Scale',
    badge: 'Logistics Fleet',
    specs: 'Premium Cast PVC with Micro Air-Release · UV Overlaminate',
    floatingChipTop: { text: 'Vinyl options and care by product' },
    floatingCardBottom: {
      tag: 'VEHICLE FINISH ASSESSMENT',
      headline: 'Commercial Fleet Rebrand',
      detail: 'Finish suitability assessed before application',
    },
    statPill: 'Removal depends on finish and application',
  },
];

const SignageViewingCalculator = dynamic(
  () => import('./SignageViewingCalculator').then((m) => m.SignageViewingCalculator),
  {
    ssr: false,
    loading: () => (
      <div className="card-theme p-8 rounded-[var(--radius-lg)] text-center text-sm text-[var(--text-muted)] animate-pulse">
        Initializing Viewing Distance Engine...
      </div>
    ),
  }
);

const IlluminationGuide = dynamic(
  () => import('./IlluminationGuide').then((m) => m.IlluminationGuide),
  {
    ssr: false,
    loading: () => (
      <div className="card-theme p-8 rounded-[var(--radius-lg)] text-center text-sm text-[var(--text-muted)] animate-pulse">
        Loading Illumination Comparator...
      </div>
    ),
  }
);

/* ------------------------------------------------------------------ */
/* Data Definitions                                                   */
/* ------------------------------------------------------------------ */

interface SignSystemCategory {
  id: string;
  title: string;
  badge: string;
  subtitle: string;
  description: string;
  photoSrc: string;
  specs: { label: string; value: string }[];
  applications: string[];
}

const SIGN_SYSTEMS: SignSystemCategory[] = [
  {
    id: 'channel-letters',
    title: '3D Illuminated Channel Letters',
    badge: 'Flagship Commercial',
    subtitle: 'High-Impact Brand Identity',
    description:
      'Individually fabricated 3D letters with stainless steel or aluminum returns and acrylic faces. LED module models and ingress ratings are specified for each project.',
    photoSrc: '/images/signage/3d-channel-letters.webp',
    specs: [
      { label: 'Face Material', value: '3mm Cast Acrylic (Diffusing)' },
      { label: 'Returns / Housing', value: '0.8-1.2mm SS304 or Powdered AL' },
      { label: 'Illumination', value: 'LED module and ingress rating confirmed per project' },
      { label: 'Service Life', value: 'Manufacturer rating varies by selected component' },
    ],
    applications: ['Corporate Headquarters', 'Bank Branches', 'Retail Flagships', 'Hospital Entrances'],
  },
  {
    id: 'lightboxes',
    title: 'Architectural Lightboxes & Fascias',
    badge: 'Seamless Illumination',
    subtitle: 'Modern Clean Geometry',
    description:
      'Aluminum sign cabinets featuring edge-lit or backlit LED arrays with tension fabric or poly fronts. Enclosure and weather-sealing specifications are selected for the installation environment.',
    photoSrc: '/images/signage/architectural-fabric-lightbox.webp',
    specs: [
      { label: 'Frame Extrusion', value: 'Heavy-Gauge Anodized Aluminum' },
      { label: 'Face Options', value: 'Polycarbonate / Acrylic / Tension Fabric' },
      { label: 'Power Consumption', value: 'Ultra-low LED driver (Mean Well)' },
      { label: 'Maintenance', value: 'Quick-access modular front face' },
    ],
    applications: ['Shopping Mall Storefronts', 'Drive-Thrus', 'Airport Terminals', 'Office Parks'],
  },
  {
    id: 'storefront-facades',
    title: 'Architectural Storefronts & 3D Acrylic Facades',
    badge: 'Flagship Retail & Corporate',
    subtitle: 'High-Impact Street Visibility',
    description:
      'Architectural building facades combining aluminum composite panel cladding, 3D acrylic lettering, and perimeter LED lighting specified for the installation.',
    photoSrc: '/images/signage/3d-acrylic-facade.webp',
    specs: [
      { label: 'Cladding Material', value: 'Fire-Retardant 4mm PVDF Aluminum Composite' },
      { label: 'Letter Construction', value: 'Fabricated Cast Acrylic with Mirror Finish' },
      { label: 'Waterproofing', value: 'Internal silicone seal & drainage channels' },
      { label: 'Installation', value: 'Concealed substructure with zero visible bolts' },
    ],
    applications: ['Corporate Flagships', 'Banking Halls', 'Automotive Showrooms', 'Retail Boutiques'],
  },
  {
    id: 'pylons-monuments',
    title: 'Pylon, Totem & Highway Monuments',
    badge: 'Structural Landmark',
    subtitle: 'Visible from 150+ Meters',
    description:
      'Freestanding multi-tenant pylon signs and corporate entry monuments. Structural design, clearances, and permit requirements are assessed for each site.',
    photoSrc: '/images/signage/highway-monolith-pylon.webp',
    specs: [
      { label: 'Chassis Structure', value: 'Hot-Dip Galvanized Structural Steel' },
      { label: 'Cladding Material', value: 'Aluminum Composite Panel (ACP) 4mm' },
      { label: 'Wind Loads', value: 'Assessed for the project site' },
      { label: 'Permits', value: 'Requirements confirmed for the location' },
    ],
    applications: ['Petrol Stations', 'Commercial Business Parks', 'Hotel Entrances', 'Industrial Complexes'],
  },
];

function getSignSystemDetails(system: SignSystemCategory): ProductDetails {
  return {
    id: system.id,
    division: 'signage',
    title: system.title,
    category: system.badge,
    image: system.photoSrc,
    alt: system.title,
    description: system.description,
    detailsHeading: 'Technical specifications & applications',
    details: [
      ...system.specs.map((spec) => `${spec.label}: ${spec.value}`),
      `Typical applications: ${system.applications.join(', ')}`,
    ],
  };
}

const SIGNAGE_STEPS = [
  {
    num: '01',
    title: 'Site Laser Survey',
    desc: 'Our technical team visits your site to measure facade dimensions, verify electrical points, and analyze structural mounting substrates.',
    tech: 'Leica Laser Disto · Substrate Check',
  },
  {
    num: '02',
    title: 'Structural CAD & Engineering',
    desc: 'Project drawings, structural calculations, and electrical plans are scoped to the site and applicable approval requirements.',
    tech: 'Project-specific drawings and specifications',
  },
  {
    num: '03',
    title: 'CNC Precision Fabrication',
    desc: 'Fabrication methods, component checks, and finishing are confirmed against the approved project specification.',
    tech: 'Fabrication and checks by project scope',
  },
  {
    num: '04',
    title: 'Rigging & Installation',
    desc: 'Installation method, access equipment, wiring, and safety requirements are confirmed for each site.',
    tech: 'Installation and warranty terms confirmed per project',
  },
];

const VEHICLE_COMPARISON = [
  {
    type: 'Saloon / Sedan',
    fullWrap: 'KES 45,000 - 70,000',
    halfWrap: 'KES 25,000 - 35,000',
    impressions: '35,000 / day',
    lifespan: 'Varies by vinyl, exposure, and care',
    bestFor: 'Corporate sales fleets, taxi branding, executive vehicles',
    coverage: '~14 - 18 m²',
  },
  {
    type: 'SUV / Double Cab Pickup',
    fullWrap: 'KES 65,000 - 95,000',
    halfWrap: 'KES 35,000 - 48,000',
    impressions: '50,000 / day',
    lifespan: 'Varies by vinyl, exposure, and care',
    bestFor: 'Field engineering teams, agro-chemical & telecom support vehicles',
    coverage: '~20 - 26 m²',
  },
  {
    type: 'Commercial Van (HiAce / Transit)',
    fullWrap: 'KES 75,000 - 110,000',
    halfWrap: 'KES 40,000 - 55,000',
    impressions: '65,000 / day',
    lifespan: 'Varies by vinyl, exposure, and care',
    bestFor: 'Express courier services, bakery & FMCG distribution, catering vans',
    coverage: '~24 - 32 m²',
  },
  {
    type: 'Medium Lorry (Canter / FRR)',
    fullWrap: 'KES 95,000 - 160,000',
    halfWrap: 'KES 50,000 - 75,000',
    impressions: '80,000 / day',
    lifespan: 'Varies by vinyl, exposure, and care',
    bestFor: 'Manufacturing logistics, beverage distribution, multi-region routes',
    coverage: '~35 - 50 m²',
  },
  {
    type: 'Public Bus / High-Capacity Coach',
    fullWrap: 'KES 140,000 - 240,000',
    halfWrap: 'KES 75,000 - 110,000',
    impressions: '100,000+ / day',
    lifespan: 'Varies by vinyl, exposure, and care',
    bestFor: 'Public transport operators, corporate shuttles, school bus branding',
    coverage: '~60 - 85 m²',
  },
];

/* ------------------------------------------------------------------ */
/* SignageHome Component                                               */
/* ------------------------------------------------------------------ */

export function SignageHome() {
  const [activeVehicle, setActiveVehicle] = useState(0);
  const [activeProductDetail, setActiveProductDetail] = useState<ProductDetails | null>(null);

  return (
    <div className="relative">
      {/* ── 1. HIGH-TECH SIGNAGE HERO (Wordings on Right Side · Blueprint Engineering Grid) ── */}
      {/* Engineered to occupy ~6/8 of the screen (~75-80vh) with NO vertical scrolling on desktop */}
      <section className="relative min-h-[82vh] lg:h-[calc(100vh-65px)] lg:max-h-[760px] flex items-center overflow-hidden py-6 sm:py-8 border-b border-white/10 bg-[#090b0e] text-white">
        {/* Subtle Ambient Blueprint Grid & Electric Blue Glow */}
        <div className="absolute inset-0 pointer-events-none z-0" aria-hidden="true">
          <div className="absolute top-1/4 -right-28 w-[500px] h-[500px] rounded-full bg-[#0070f3] opacity-[0.12] blur-[140px]" />
          <div
            className="absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, #ffffff 0px, #ffffff 1px, transparent 1px, transparent 44px), repeating-linear-gradient(90deg, #ffffff 0px, #ffffff 1px, transparent 1px, transparent 44px)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#090b0e]/30 to-[#090b0e]" />
        </div>

        <div className="relative z-10 max-w-content mx-auto px-4 sm:px-6 w-full">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* ── LEFT AREA: AUTO-CYCLING REAL SIGNAGE STAGE WITH FLOATING CHIPS ── */}
            <div className="lg:col-span-6 w-full order-2 lg:order-1">
              <Reveal delay={240}>
                <DivisionHeroShowcase
                  division="signage"
                  accentColor="#0070f3"
                  glowColor="#38bdf8"
                  slides={SIGNAGE_HERO_SLIDES}
                />
              </Reveal>
            </div>

            {/* ── RIGHT AREA: VALUE PROPOSITION (As requested: "signage right text") ── */}
            <div className="lg:col-span-6 flex flex-col items-start lg:items-start text-left order-1 lg:order-2">
              <Reveal>
                <div className="inline-flex items-center gap-2.5 px-3.5 py-1 rounded-full bg-white/5 border border-white/10 mb-3 sm:mb-4 shadow-xs backdrop-blur-md">
                  <span className="w-2 h-2 rounded-full bg-[#0070f3] animate-pulse" />
                  <span className="font-mono text-[10px] sm:text-[11px] font-semibold text-[#38bdf8] tracking-widest uppercase">
                    Touchline Signage // Division 02
                  </span>
                </div>

                <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] xl:text-[3.6rem] leading-[0.98] mb-3 text-white tracking-tight text-balance">
                  Signs that speak <br />
                  <span className="bg-gradient-to-r from-[#0070f3] via-[#0ea5e9] to-[#38bdf8] bg-clip-text text-transparent">
                    before you say a word.
                  </span>
                </h1>
              </Reveal>

              <Reveal delay={120}>
                <p className="text-sm sm:text-base text-neutral-300 leading-relaxed mb-4 sm:mb-6 max-w-xl text-balance">
                From high-rise 3D illuminated channel letters in Nairobi&apos;s CBD to highway pylon signs and corporate vehicle fleet wraps. Touchline projects have reached 14+ counties; specifications are scoped to each site and installation.
                </p>
              </Reveal>

              <Reveal delay={200}>
                <div className="flex flex-wrap items-center gap-3 mb-6 sm:mb-8">
                  <a
                    href="#fast-quote"
                    className="btn-primary btn-magnetic glow-accent inline-flex min-h-11 items-center px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold rounded-xl"
                  >
                    Request a Quote <span>→</span>
                  </a>
                  <a
                    href="#sign-systems"
                    className="px-5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium bg-white/5 hover:bg-white/10 text-white border border-white/15 backdrop-blur-md transition-all"
                  >
                    Explore Sign Systems
                  </a>
                  <Link
                    href="/find-solution?brand=signage"
                    className="inline-flex min-h-11 items-center rounded-xl border border-white/15 px-5 py-2.5 text-xs font-medium text-white transition-colors hover:border-white/30 hover:bg-white/5 sm:py-3 sm:text-sm"
                  >
                    Help me choose
                  </Link>
                </div>
              </Reveal>

              {/* Service details */}
              <Reveal delay={280} className="w-full">
                <div className="grid keep-cols grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-4 sm:pt-5 border-t border-white/10 w-full max-w-lg">
                  <div>
                    <div className="font-display text-2xl lg:text-3xl font-bold text-white">14+</div>
                    <div className="font-mono text-[10px] sm:text-[11px] text-neutral-400 uppercase tracking-wider">
                      Counties Reached
                    </div>
                  </div>
                  <div>
                    <div className="font-display text-2xl lg:text-3xl font-bold text-[#38bdf8]">Site-Specific</div>
                    <div className="font-mono text-[10px] sm:text-[11px] text-neutral-400 uppercase tracking-wider">
                      Design Scope
                    </div>
                  </div>
                  <div>
                    <div className="font-display text-2xl lg:text-3xl font-bold text-white">By System</div>
                    <div className="font-mono text-[10px] sm:text-[11px] text-neutral-400 uppercase tracking-wider">
                      Component Specs
                    </div>
                  </div>
                  <div>
                    <div className="font-display text-2xl lg:text-3xl font-bold text-[#38bdf8]">In Quote</div>
                    <div className="font-mono text-[10px] sm:text-[11px] text-neutral-400 uppercase tracking-wider">
                      Warranty Terms
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. STICKY QUICK WAYFINDER ─────────────────────────────── */}
      <nav
        aria-label="Signage Section Navigation"
        className="sticky top-[117px] lg:top-[71px] z-30 bg-[var(--bg)]/90 backdrop-blur-xl border-b border-[var(--border)] py-2 px-4 sm:px-6 overflow-x-auto scrollbar-none"
      >
        <div className="max-w-content mx-auto flex items-center justify-start md:justify-center gap-1.5 p-1 rounded-full bg-[var(--surface)] border border-[var(--border)] w-fit text-xs whitespace-nowrap shadow-xs">
          <a
            href="#sign-systems"
            className="inline-flex min-h-11 items-center px-3 py-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-soft)] transition-colors font-medium"
          >
            Core Systems
          </a>
          <a
            href="#fast-quote"
            className="inline-flex min-h-11 items-center px-3 py-1 rounded-full bg-[#0070f3]/10 text-[var(--accent-text)] font-semibold border border-[#0070f3]/20 hover:bg-[#0070f3]/20 transition-colors"
          >
            Quick Quote
          </a>
          <a
            href="#viewing-distance"
            className="inline-flex min-h-11 items-center px-3 py-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-soft)] transition-colors font-medium"
          >
            Viewing Distance Calc
          </a>
          <a
            href="#illumination"
            className="inline-flex min-h-11 items-center px-3 py-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-soft)] transition-colors font-medium"
          >
            Illumination Guide
          </a>
          <a
            href="#vehicle-wraps"
            className="inline-flex min-h-11 items-center px-3 py-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-soft)] transition-colors font-medium"
          >
            Fleet Wraps
          </a>
          <a
            href="#climate-zones"
            className="inline-flex min-h-11 items-center px-3 py-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-soft)] transition-colors font-medium"
          >
            Climate Zones
          </a>
          <a
            href="#pipeline"
            className="inline-flex min-h-11 items-center px-3 py-1 rounded-full text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-soft)] transition-colors font-medium"
          >
            Installation Steps
          </a>
        </div>
      </nav>

      {/* ── 3. SIGN SYSTEMS & REAL WORKS GATEWAY ──────────────── */}
      <section id="sign-systems" className="section-py bg-[var(--bg)] border-b border-[var(--border)] scroll-section !scroll-mt-44 lg:!scroll-mt-32">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="grid gap-4 md:grid-cols-2 md:items-end mb-10">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
                  Architectural Sign Systems
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[var(--text)] text-balance">
                  Engineered Signage Standards
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed max-w-xl md:justify-self-end">
                Fabrication methods and structural requirements are scoped to each project and installation site.
              </p>
            </div>
          </Reveal>

          {/* 4 Flagship Systems Grid */}
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {SIGN_SYSTEMS.map((system, i) => (
              <Reveal key={system.id} delay={i * 80}>
                <div className="card-surface rounded-[var(--radius-lg)] p-6 sm:p-8 border border-[var(--border)] hover:border-[#0070f3]/40 transition-all flex flex-col justify-between h-full shadow-xs">
                  <div>
                    <button
                      type="button"
                      aria-label={`View ${system.title} details`}
                      onClick={() => setActiveProductDetail(getSignSystemDetails(system))}
                      className="relative mb-6 block aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/10 bg-black/40 p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0070f3]"
                    >
                      <Image
                        src={system.photoSrc}
                        alt={system.title}
                        fill
                        className="object-contain"
                        sizes="(max-width: 768px) 100vw, 550px"
                      />
                      <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-black/80 text-white backdrop-blur-xs">
                        {system.badge}
                      </div>
                      <span className="absolute bottom-3 right-3 rounded bg-black/75 px-2 py-1 font-mono text-[9px] uppercase tracking-wide text-white">
                        View details
                      </span>
                    </button>
                    <h3 className="font-display text-2xl text-[var(--text)] mb-3">{system.title}</h3>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-6">{system.description}</p>
                    
                    {/* Technical Specs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-6 text-xs font-mono">
                      {system.specs.map((sp) => (
                        <div key={sp.label} className="p-2 rounded bg-[var(--bg-soft)] border border-[var(--border)]">
                          <span className="text-[10px] text-[var(--text-muted)] block uppercase">{sp.label}</span>
                          <span className="font-medium text-[var(--text)] text-[11px] break-words block">{sp.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[var(--border)]">
                    <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase tracking-wider block mb-1">
                      Typical applications
                    </span>
                    <p className="text-sm text-[var(--text)] leading-relaxed">
                      {system.applications.join(', ')}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveProductDetail(getSignSystemDetails(system))}
                      className="mt-4 inline-flex min-h-11 items-center gap-2 p-0 text-sm font-semibold text-[var(--accent-text)] hover:underline"
                    >
                      View product details
                      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                        <path d="M4 10h12m-5-5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* ── High-Impact Gateway to the Portfolio & Catalog PDF ──────── */}
          <Reveal delay={200}>
            <div className="p-8 rounded-2xl bg-gradient-to-r from-neutral-900 via-neutral-900 to-neutral-800 text-white border border-[#0070f3]/30 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0070f3]/20 text-[#38bdf8] font-mono text-xs uppercase tracking-widest font-semibold mb-3">
                  Signage Project Gallery
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2">
                  Explore the Signage Portfolio
                </h3>
                <p className="text-sm text-neutral-300 max-w-2xl leading-relaxed">
                  See architectural signs including 3D channel letters, freestanding highway monoliths, SEG lightboxes, neon, and campus directional totems.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/portfolio?brand=signage"
                  className="inline-flex min-h-11 items-center px-6 py-3 rounded-xl bg-[#0070f3] hover:bg-[#0070f3]/90 text-white font-bold text-sm shadow-md transition-all gap-2"
                >
                  <span>View Signage Portfolio</span>
                  <span>→</span>
                </Link>
                <Link
                  href="/catalog/signage/pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm border border-white/20 transition-all gap-2"
                >
                  <span>Download Architectural PDF</span>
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
                <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
                  Engineering &amp; Installation
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[var(--text)] text-balance">
                  How We Fabricate &amp; Install
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl md:justify-self-end">
                From site measurements to installation planning based on project requirements.
              </p>
            </div>
          </Reveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SIGNAGE_STEPS.map((step, i) => (
              <Reveal key={step.num} delay={i * 80}>
                <div className="card-surface p-6 sm:p-8 rounded-[var(--radius-lg)] border border-[var(--border)] h-full flex flex-col justify-between">
                  <div>
                    <span className="font-display text-4xl text-[var(--accent-text)]/30 block mb-4">
                      {step.num}
                    </span>
                    <h3 className="font-display text-xl text-[var(--text)] mb-3">{step.title}</h3>
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-4">{step.desc}</p>
                  </div>
                  <div className="pt-4 border-t border-[var(--border)]">
                    <span className="text-[11px] font-mono text-[var(--accent-text)] block">{step.tech}</span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. VEHICLE FLEET BRANDING COMPARISON ───────────────────── */}
      <section id="vehicle-wraps" className="section-py bg-[var(--bg)] border-b border-[var(--border)] scroll-section !scroll-mt-44 lg:!scroll-mt-32">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="grid gap-4 md:grid-cols-2 md:items-end mb-10">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
                  Transit Advertising
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[var(--text)] text-balance">
                  Vehicle Fleet Wraps
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl md:justify-self-end">
                High-durability cast vinyl wraps engineered for Kenya&apos;s highways, sun, and fleet washing schedules.
              </p>
            </div>
          </Reveal>

          {/* Vehicle selector tabs */}
          <div
            role="group"
            aria-label="Select vehicle type for wrap estimates"
            className="grid keep-cols grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-wrap lg:justify-center gap-2 mb-10"
          >
            {VEHICLE_COMPARISON.map((v, idx) => (
              <button
                key={v.type}
                type="button"
                onClick={() => setActiveVehicle(idx)}
                aria-pressed={activeVehicle === idx}
                className={`inline-flex min-h-11 w-full min-w-0 items-center justify-center px-3 py-2 rounded-full text-center text-xs leading-tight font-mono tracking-wider uppercase transition-all lg:w-auto lg:px-4 ${
                  activeVehicle === idx
                    ? 'bg-[#0070f3] text-white font-bold shadow-md'
                    : 'bg-[var(--surface)] text-[var(--text-muted)] border border-[var(--border)] hover:border-[#0070f3]'
                }`}
              >
                {v.type}
              </button>
            ))}
          </div>

          {/* Active vehicle card */}
          <div className="card-surface rounded-[var(--radius-lg)] p-8 sm:p-12 border border-[var(--border)] max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-[var(--border)] gap-4">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)]">
                  Vehicle Category
                </span>
                <h3 className="font-display text-3xl text-[var(--text)] mt-1">
                  {VEHICLE_COMPARISON[activeVehicle].type}
                </h3>
              </div>
              <span className="font-mono text-xs text-[var(--text-muted)] bg-[var(--bg-soft)] px-3 py-1.5 rounded-full border border-[var(--border)]">
                {VEHICLE_COMPARISON[activeVehicle].coverage}
              </span>
            </div>

            <p className="text-base text-[var(--text)] leading-relaxed mb-8">
              {VEHICLE_COMPARISON[activeVehicle].bestFor}
            </p>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <span className="text-xs font-mono text-[var(--text-muted)] block mb-1">FULL WRAP ESTIMATE</span>
                <span className="text-base font-bold text-[var(--accent-text)]">
                  {VEHICLE_COMPARISON[activeVehicle].fullWrap}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <span className="text-xs font-mono text-[var(--text-muted)] block mb-1">HALF WRAP / SPOT</span>
                <span className="text-base font-bold text-[var(--text)]">
                  {VEHICLE_COMPARISON[activeVehicle].halfWrap}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <span className="text-xs font-mono text-[var(--text-muted)] block mb-1">DAILY IMPRESSIONS</span>
                <span className="text-base font-semibold text-[var(--text)]">
                  {VEHICLE_COMPARISON[activeVehicle].impressions}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
                <span className="text-xs font-mono text-[var(--text-muted)] block mb-1">UV LIFESPAN</span>
                <span className="text-base font-semibold text-[var(--text)]">
                  {VEHICLE_COMPARISON[activeVehicle].lifespan}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. VIEWING DISTANCE CALCULATOR ────────────────────────── */}
      <section id="viewing-distance" className="section-py bg-[var(--bg-soft)] border-b border-[var(--border)] scroll-section !scroll-mt-44 lg:!scroll-mt-32">
        <div className="max-w-content mx-auto px-6">
          <SignageViewingCalculator />
        </div>
      </section>

      {/* ── 7. ILLUMINATION GUIDE ─────────────────────────────────── */}
      <section id="illumination" className="section-py bg-[var(--bg)] border-b border-[var(--border)] scroll-section !scroll-mt-44 lg:!scroll-mt-32">
        <div className="max-w-content mx-auto px-6">
          <IlluminationGuide />
        </div>
      </section>

      {/* ── 8. CLIMATE ZONES ──────────────────────────────────────── */}
      <section id="climate-zones" className="section-py bg-[var(--bg-soft)] border-b border-[var(--border)] scroll-section !scroll-mt-44 lg:!scroll-mt-32">
        <div className="max-w-content mx-auto px-6">
          <SignageZoneDetector />
        </div>
      </section>

      {/* ── 9. FAST QUOTE WIDGET ──────────────────────────────────── */}
      <section id="fast-quote" className="section-py !scroll-mt-44 lg:!scroll-mt-32 bg-[var(--bg)] border-b border-[var(--border)] scroll-section">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="grid gap-4 md:grid-cols-2 md:items-end mb-10">
              <div>
                <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
                  Quick Quote Request
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-[var(--text)] text-balance">
                  Tell Us About Your Signage
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl md:justify-self-end">
                Share what you need and our team will follow up to confirm specifications, site requirements, and pricing.
              </p>
            </div>
          </Reveal>
          <div className="max-w-3xl mx-auto">
            <FastQuoteWidget initialBrand="signage" showDivisionSelector={false} />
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
