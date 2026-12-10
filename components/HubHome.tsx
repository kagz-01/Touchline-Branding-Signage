'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { Logo } from './Logo';
import { Reveal } from './Reveal';
import { HowItWorks } from './HowItWorks';
import { FastQuoteWidget } from './FastQuoteWidget';
import { EcosystemInteractiveShowcase } from './EcosystemInteractiveShowcase';
import { EcosystemHeroSlideshow } from './EcosystemHeroSlideshow';
import { ClientTrustMarquee } from './ClientTrustMarquee';
import { BRANDS } from '@/config/brands';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '@/lib/whatsapp';

function getBrandUrl(brandId: 'branding' | 'signage'): string {
  if (typeof window === 'undefined') return `/${brandId}`;
  const isDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (isDev) return `/${brandId}`;
  return `https://${brandId}.touchlineltd.co.ke/`;
}

const HERO_DIVISIONS = [
  { id: 'branding', label: 'Branding & Apparel', detail: 'Uniforms · merchandise', color: '#c8960c' },
  { id: 'signage', label: 'Signage & Fabrication', detail: 'Signs · wayfinding', color: '#0070f3' },
  { id: 'giftshop', label: 'Gift Shop', detail: 'Hampers · corporate gifts', color: '#9B1B5A', href: 'https://touchgiftshop.co.ke', external: true },
  { id: 'awards', label: 'Awards', detail: 'Trophies · plaques', color: '#9B2345', href: 'https://awards.touchlineltd.co.ke', external: true },
] as const;

const CLIENT_SECTORS = [
  { name: 'Corporate & Banking', desc: 'Office signage, branded apparel, and executive gifts' },
  { name: 'Government & Tenders', desc: 'Uniform supply and bulk orders for tender requirements' },
  { name: 'Retail & Hospitality', desc: 'Storefront signs, staff apparel, and display graphics' },
  { name: 'Logistics & Fleet', desc: 'Vehicle graphics and warehouse wayfinding' },
];

/* ------------------------------------------------------------------ */
/* Main HubHome Component                                              */
/* ------------------------------------------------------------------ */

export function HubHome() {
  const [activePillar, setActivePillar] = useState<'branding' | 'signage'>('branding');
  const activeDivision = BRANDS[activePillar];
  const servicePreviews = activeDivision.serviceCategories
    .slice(0, 2)
    .flatMap((category) => category.services.slice(0, 2).map((service) => ({
      ...service,
      category: category.name,
    })));

  return (
    <div className="relative">
      {/* ── 1. SPLIT CINEMATIC HERO (Asymmetrical Power Split: Hero Stage + 2x2 Quad Gateway) ── */}
      <section className="relative flex min-h-0 items-center overflow-hidden border-b border-white/10 bg-[#090b0e] py-8 text-white lg:min-h-[calc(100vh-65px)] sm:py-14">
        {/* Full-Bleed Executive Background Image */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
          <Image
            src="/images/heroes/hub-hero-bg.webp"
            alt="Touchline Executive Workspace"
            fill
            priority
            quality={95}
            className="object-cover object-center opacity-90 brightness-105 contrast-[1.08] saturate-[1.05]"
          />
          {/* Targeted Left Scrim: Gently deepens behind the left column text so copy is razor-sharp */}
          <div className="absolute inset-y-0 left-0 w-full lg:w-7/12 bg-gradient-to-r from-[#090b0e]/85 via-[#090b0e]/40 to-transparent pointer-events-none" />

          {/* Subtle Top & Bottom Gradient to smoothly anchor nav and divider */}
          <div className="absolute top-0 inset-x-0 h-20 bg-gradient-to-b from-[#090b0e]/60 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 inset-x-0 h-28 bg-gradient-to-t from-[#090b0e] via-[#090b0e]/40 to-transparent pointer-events-none" />

          {/* Soft Brand Warmth */}
          <div className="absolute top-1/4 -left-28 w-[450px] h-[450px] rounded-full bg-[#c8960c] opacity-[0.06] blur-[140px]" />
          <div className="absolute top-1/3 -right-28 w-[450px] h-[450px] rounded-full bg-[#0070f3] opacity-[0.06] blur-[140px]" />
        </div>

        <div className="relative z-10 max-w-content mx-auto px-4 sm:px-6 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-10 items-center">
            {/* ── LEFT COLUMN: Headline, Value Prop & Prominent hub-hero Stage ── */}
            <div className="flex flex-col justify-center space-y-4 sm:space-y-5 lg:col-span-6">
              <Reveal>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 shadow-sm backdrop-blur-md">
                  <span className="w-2 h-2 rounded-full bg-[#c8960c] animate-pulse" />
                  <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.25em] text-neutral-300">
                    Touchline Group · East Africa
                  </span>
                </div>
              </Reveal>

              <Reveal delay={60}>
                <h1 className="font-display text-3xl sm:text-4xl xl:text-[2.85rem] leading-[1.02] tracking-tight text-white text-balance drop-shadow-md">
                  YOUR BRAND, <br className="hidden sm:inline" />
                  BUILT <span className="bg-gradient-to-r from-[#0070f3] via-[#0ea5e9] to-[#38bdf8] bg-clip-text text-transparent">VISIBLE</span> &amp; <span className="text-[#c8960c]">PHYSICAL.</span>
                </h1>
              </Reveal>

              <Reveal delay={120}>
                <p className="text-sm leading-relaxed font-normal text-neutral-200 text-balance drop-shadow-sm">
                  From uniforms and signs to gifts and awards, one team takes your project from brief to delivery.
                </p>
              </Reveal>

              <Reveal delay={180}>
                <div className="flex flex-wrap items-center gap-3 pt-0.5">
                  <Link
                    href="/book"
                    className="btn-primary min-h-11 rounded-xl px-5 py-2.5 text-sm font-semibold shadow-lg shadow-[#c8960c]/20 sm:px-6"
                  >
                    Get a quote <span>→</span>
                  </Link>
                  <Link
                    href="/find-solution"
                    className="inline-flex min-h-11 items-center rounded-xl border border-white/20 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/40 hover:bg-white/5"
                  >
                    Help me choose
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      buildWhatsAppMessage("I'd like to discuss a branding or signage project. Please advise me on the next steps."),
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="hidden min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-md transition-all hover:bg-white/10 lg:flex sm:px-5"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    WhatsApp Desk Hotline
                  </a>
                  <a
                    href="#hub-work"
                    className="inline-flex min-h-11 items-center px-1 text-sm font-medium text-neutral-200 underline-offset-4 hover:text-white hover:underline lg:hidden"
                  >
                    Explore all four divisions <span className="ml-1" aria-hidden="true">↓</span>
                  </a>
                </div>
              </Reveal>

              <nav aria-label="Explore Touchline divisions" className="grid grid-cols-2 gap-2.5 lg:hidden">
                {HERO_DIVISIONS.map((division, index) => {
                  const href = division.id === 'branding'
                    ? getBrandUrl('branding')
                    : division.id === 'signage'
                    ? getBrandUrl('signage')
                    : division.href;
                  const external = 'external' in division && division.external;

                  return (
                    <a
                      key={division.id}
                      href={href}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noopener noreferrer' : undefined}
                      className="group flex min-h-[76px] items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2.5 transition-colors hover:border-white/30 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                      style={{ outlineColor: division.color }}
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold"
                        style={{ backgroundColor: `${division.color}24`, color: division.color }}
                        aria-hidden="true"
                      >
                        0{index + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-white">
                          {division.label}
                        </span>
                        <span className="mt-0.5 block truncate text-[10px] text-neutral-300">
                          {division.detail}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-neutral-300" aria-hidden="true">→</span>
                    </a>
                  );
                })}
              </nav>

              <Reveal delay={240}>
                <div className="hidden aspect-[16/10] lg:block">
                  <EcosystemHeroSlideshow />
                </div>
              </Reveal>
            </div>

            {/* ── RIGHT COLUMN: Interactive 2x2 Quad-Gateway Stack ── */}
            <div className="hidden flex-col justify-center lg:col-span-6 lg:flex">
              <div className="grid grid-cols-2 sm:grid-cols-2 gap-2.5 sm:gap-3.5 xl:gap-4 items-stretch">
                {/* ── DIVISION 01: TOUCHLINE BRANDING ──────────────── */}
                <Reveal delay={220}>
                  <a
                    href={getBrandUrl('branding')}
                    className="group relative flex flex-col justify-between p-4 sm:p-4.5 rounded-2xl bg-gradient-to-b from-[#18140b] to-[#0e0c08] border border-amber-900/40 hover:border-[#c8960c]/80 transition-all duration-300 shadow-xl overflow-hidden min-h-[240px] sm:min-h-[255px] h-full"
                  >
                    <div className="absolute -top-16 -left-16 w-36 h-36 rounded-full bg-[#c8960c]/15 blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-500" />

                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#c8960c] bg-[#c8960c]/10 px-2 py-0.5 rounded border border-[#c8960c]/20 font-semibold">
                          Div 01 · Apparel &amp; Merch
                        </span>
                        <span className="font-mono text-[9px] text-amber-200/80 group-hover:text-amber-200 transition-colors">
                          branding.touchlineltd.co.ke ↗
                        </span>
                      </div>

                      <div className="flex items-center justify-between mb-2">
                        <Logo brand="branding" className="h-5 sm:h-6 w-auto" forceLight />
                        <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-amber-500/25 bg-black/40 shrink-0">
                          <Image
                            src="/images/branding/apparel-executive-polo.webp"
                            alt="Touchline Executive Polo"
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>
                      </div>

                      <h3 className="font-display text-sm sm:text-base text-amber-50 mb-1 group-hover:text-[#d4a820] transition-colors leading-snug">
                        The Merchandise People Carry.
                      </h3>

                      <p className="text-[11px] text-amber-100/70 leading-relaxed mb-2 line-clamp-2">
                        Screen printing, DTF, embroidery, corporate uniforms, and tender support for projects across 14+ counties.
                      </p>

                      <div className="flex flex-wrap gap-1 mb-2">
                        {['Screen & DTF', 'Embroidery', 'Staff Uniforms'].map((tag) => (
                          <span
                            key={tag}
                            className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-amber-950/40 text-amber-200/80 border border-amber-800/30"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="relative z-10 pt-2 border-t border-amber-900/30 flex items-center justify-end">
                      <span className="font-display text-[10px] uppercase tracking-wider text-[#d4a820] flex items-center gap-1 group-hover:gap-2 transition-all">
                        Explore Branding <span>→</span>
                      </span>
                    </div>
                  </a>
                </Reveal>

                {/* ── DIVISION 02: TOUCHLINE SIGNAGE ──────────────── */}
                <Reveal delay={260}>
                  <a
                    href={getBrandUrl('signage')}
                    className="group relative flex flex-col justify-between p-4 sm:p-4.5 rounded-2xl bg-gradient-to-b from-[#0b131f] to-[#060b12] border border-blue-900/40 hover:border-[#0070f3]/80 transition-all duration-300 shadow-xl overflow-hidden min-h-[240px] sm:min-h-[255px] h-full"
                  >
                    <div className="absolute -top-16 -right-16 w-36 h-36 rounded-full bg-[#0070f3]/15 blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-500" />

                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#38bdf8] bg-[#0070f3]/10 px-2 py-0.5 rounded border border-[#0070f3]/20 font-semibold">
                          Div 02 · Architectural Signs
                        </span>
                        <span className="font-mono text-[9px] text-blue-200/80 group-hover:text-blue-200 transition-colors">
                          signage.touchlineltd.co.ke ↗
                        </span>
                      </div>

                      <div className="flex items-center justify-between mb-2">
                        <Logo brand="signage" className="h-5 sm:h-6 w-auto" forceLight />
                        <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-blue-500/25 bg-black/40 shrink-0">
                          <Image
                            src="/images/signage/3d-channel-letters.webp"
                            alt="Touchline 3D Channel Letters"
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>
                      </div>

                      <h3 className="font-display text-sm sm:text-base text-blue-50 mb-1 group-hover:text-[#38bdf8] transition-colors leading-snug">
                        The Signs People See.
                      </h3>

                      <p className="text-[11px] text-blue-100/70 leading-relaxed mb-2 line-clamp-2">
                        3D channel letters, LED lightboxes, vehicle fleet wraps, and architectural monuments.
                      </p>

                      <div className="flex flex-wrap gap-1 mb-2">
                        {['3D Letters', 'LED Lightboxes', 'Fleet Wraps'].map((tag) => (
                          <span
                            key={tag}
                            className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-blue-950/40 text-blue-200/80 border border-blue-800/30"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="relative z-10 pt-2 border-t border-blue-900/30 flex items-center justify-end">
                      <span className="font-display text-[10px] uppercase tracking-wider text-[#38bdf8] flex items-center gap-1 group-hover:gap-2 transition-all">
                        Explore Signage <span>→</span>
                      </span>
                    </div>
                  </a>
                </Reveal>

                {/* ── DIVISION 03: TOUCHGIFTSHOP (SISTER COMPANY) ─── */}
                <Reveal delay={300}>
                  <a
                    href="https://touchgiftshop.co.ke"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative flex flex-col justify-between p-4 sm:p-4.5 rounded-2xl bg-gradient-to-b from-[#200d17] to-[#10060b] border border-[#9B1B5A]/40 hover:border-[#9B1B5A]/85 transition-all duration-300 shadow-xl overflow-hidden min-h-[240px] sm:min-h-[255px] h-full"
                  >
                    <div className="absolute -top-16 -left-16 w-36 h-36 rounded-full bg-[#9B1B5A]/15 blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-500" />

                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#f472b6] bg-[#9B1B5A]/15 px-2 py-0.5 rounded border border-[#9B1B5A]/30 font-semibold">
                          Div 03 · Corporate Gifts
                        </span>
                        <span className="font-mono text-[9px] text-pink-200/80 group-hover:text-pink-200 transition-colors">
                          touchgiftshop.co.ke ↗
                        </span>
                      </div>

                      <div className="flex items-center justify-between mb-2">
                        <Logo brand="giftshop" className="h-5 sm:h-6 w-auto" forceLight />
                        <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-[#9B1B5A]/30 bg-black/40 shrink-0">
                          <Image
                            src="/images/giftshop/giftshop-luxury-trio-box.webp"
                            alt="TouchGiftShop Presentation Box"
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>
                      </div>                      <h3 className="font-display text-sm sm:text-base text-pink-50 mb-1 group-hover:text-[#f472b6] transition-colors leading-snug">
                        Elevate the Art of Gifting.
                      </h3>

                      <p className="text-[11px] text-pink-100/70 leading-relaxed mb-2 line-clamp-2">
                        Kenya&apos;s premium gifting engine: Pool a Gift™ group funds, Build a Hamper studio, photo proof &amp; same-day Nairobi delivery.
                      </p>

                      <div className="flex flex-wrap gap-1 mb-2">
                        {['Pool a Gift™', 'Build a Hamper', 'Photo-Proof'].map((tag) => (
                          <span
                            key={tag}
                            className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-pink-950/40 text-pink-200/80 border border-[#9B1B5A]/30"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="relative z-10 pt-2 border-t border-[#9B1B5A]/30 flex items-center justify-between">
                      <span className="font-display text-[10px] uppercase tracking-wider text-[#f472b6] flex items-center gap-1 group-hover:gap-2 transition-all">
                        Launch Gift Lab <span>→</span>
                      </span>
                      <span className="font-mono text-[9px] text-pink-300/80">
                        Park Towers · Same-Day
                      </span>
                    </div>
                  </a>
                </Reveal>

                {/* ── DIVISION 04: TOUCHLINE AWARDS (STOREFRONT) ──── */}
                <Reveal delay={340}>
                  <a
                    href="https://awards.touchlineltd.co.ke"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative flex flex-col justify-between p-4 sm:p-4.5 rounded-2xl bg-gradient-to-b from-[#240b15] to-[#12050b] border border-[#801435]/40 hover:border-[#9B2345]/85 transition-all duration-300 shadow-xl overflow-hidden min-h-[240px] sm:min-h-[255px] h-full"
                  >
                    <div className="absolute -top-16 -right-16 w-36 h-36 rounded-full bg-[#9B2345]/15 blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-500" />

                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#fca5a5] bg-[#801435]/20 px-2 py-0.5 rounded border border-[#801435]/30 font-semibold">
                          Div 04 · Trophies &amp; Awards
                        </span>
                        <span className="font-mono text-[9px] text-rose-200/80 group-hover:text-rose-200 transition-colors">
                          awards.touchlineltd.co.ke ↗
                        </span>
                      </div>

                      <div className="flex items-center justify-between mb-2">
                        <Logo brand="awards" className="h-5 sm:h-6 w-auto" forceLight />
                        <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-[#801435]/30 bg-black/40 shrink-0">
                          <Image
                            src="/images/awards/prismara-crystal-pillar.webp"
                            alt="Touchline Optical Crystal Trophy"
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>
                      </div>

                      <h3 className="font-display text-sm sm:text-base text-rose-50 mb-1 group-hover:text-[#fca5a5] transition-colors leading-snug">
                        The Awards People Cherish.
                      </h3>

                      <p className="text-[11px] text-rose-100/70 leading-relaxed mb-2 line-clamp-2 italic">
                        &ldquo;Recognition worth remembering. Tuzo zinazostahili kukumbukwa.&rdquo;
                      </p>

                      <div className="flex flex-wrap gap-1 mb-2">
                        {['Optical Crystal', 'Laser Plaques', 'Stocked Blanks'].map((tag) => (
                          <span
                            key={tag}
                            className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-rose-950/40 text-rose-200/80 border border-[#801435]/30"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="relative z-10 pt-2 border-t border-[#801435]/30 flex items-center justify-between">
                      <span className="font-display text-[10px] uppercase tracking-wider text-[#fca5a5] flex items-center gap-1 group-hover:gap-2 transition-all">
                        Explore Awards <span>→</span>
                      </span>
                      <span className="font-mono text-[9px] text-rose-300/80">
                        Bespoke Crafted
                      </span>
                    </div>
                  </a>
                </Reveal>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 1.5. TRUST SIGNALS: ENTERPRISE & PUBLIC SECTOR MARQUEE ── */}
      <ClientTrustMarquee />

      {/* ── 2. INTERACTIVE MULTI-DIVISION COCKPIT & PHOTOGRAPHIC SHOWCASE ── */}
      <EcosystemInteractiveShowcase />

      {/* ── 2. PHILOSOPHY: THE PHYSICAL REALITY ───────────────────── */}
      <section className="section-py bg-[var(--bg)] border-b border-[var(--border)]">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(18rem,0.75fr)] lg:items-center lg:gap-14">
              <div>
                <p className="mb-4 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-text)]">
                  Brand beyond the screen
                </p>
                <h2 className="font-display text-3xl leading-tight text-[var(--text)] sm:text-5xl">
                  Most brands have a logo in a deck. Few command a <span className="grad-text">real presence.</span>
                </h2>
              </div>
              <div className="lg:border-l lg:border-[var(--border)] lg:pl-8 xl:pl-10">
                <p className="text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
                  Your brand is shaped by the things people wear, use, and see every day. We translate your visual identity into physical touchpoints designed for everyday use.
                </p>
                <div className="mt-6 h-1 w-12 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── 3. SERVICE PREVIEW ─────────────────────────────────────── */}
      <section id="the-two-pillars" className="section-py bg-[var(--bg-soft)] border-b border-[var(--border)] scroll-section">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="mb-8 grid gap-5 sm:mb-10 md:grid-cols-[minmax(0,1.15fr)_minmax(17rem,0.85fr)] md:items-end md:gap-10">
              <div>
                <span className="mb-3 block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-text)]">
                  Two specialist teams
                </span>
                <h2 className="font-display text-3xl sm:text-5xl text-[var(--text)]">
                  Explore our services
                </h2>
              </div>
              <p className="max-w-lg text-sm leading-relaxed text-[var(--text-muted)] sm:text-base md:justify-self-end">
                Browse a few real offerings from each team. Choose a division to find the services that fit your project.
              </p>
            </div>
          </Reveal>

          <div role="tablist" aria-label="Browse services by division" className="mb-6 flex w-full gap-2 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-1.5">
            {([
              { id: 'branding', label: 'Branding & Merchandise', color: '#c8960c' },
              { id: 'signage', label: 'Signage & Fabrication', color: '#0070f3' },
            ] as const).map((tab) => {
              const isActive = activePillar === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`hub-service-${tab.id}-tab`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="hub-service-panel"
                  onClick={() => setActivePillar(tab.id)}
                  onKeyDown={(event) => {
                    const nextPillar = event.key === 'ArrowRight' || event.key === 'ArrowDown'
                      ? tab.id === 'branding' ? 'signage' : 'branding'
                      : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
                      ? tab.id === 'signage' ? 'branding' : 'signage'
                      : event.key === 'Home'
                      ? 'branding'
                      : event.key === 'End'
                      ? 'signage'
                      : null;
                    if (!nextPillar) return;
                    event.preventDefault();
                    setActivePillar(nextPillar);
                    document.getElementById(`hub-service-${nextPillar}-tab`)?.focus();
                  }}
                  tabIndex={isActive ? 0 : -1}
                  className={`min-h-12 flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition-colors sm:text-base ${
                    isActive
                      ? tab.id === 'branding'
                        ? 'text-[var(--accent-ink)] shadow-sm'
                        : 'text-white shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                  style={isActive ? { backgroundColor: tab.color } : undefined}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            id="hub-service-panel"
            role="tabpanel"
            aria-labelledby={`hub-service-${activePillar}-tab`}
            tabIndex={0}
            className="w-full"
          >
            <Reveal delay={100}>
              <div>
                <div className="mb-5 flex flex-col justify-between gap-2 sm:mb-6 sm:flex-row sm:items-end">
                  <div>
                    <span
                      className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
                      style={{
                        color: activePillar === 'branding'
                          ? 'var(--branding-text)'
                          : 'var(--signage-text)',
                      }}
                    >
                      {activeDivision.name}
                    </span>
                    <p className="mt-1 text-sm text-[var(--text-muted)]">{activeDivision.tagline}</p>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    A few of our services
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {servicePreviews.map((service, index) => (
                    <article
                      key={`${service.category}-${service.name}`}
                      className="group flex min-h-52 flex-col rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors hover:border-[var(--accent)]/50 sm:p-5"
                    >
                      <div className="mb-5 flex items-center justify-between gap-2">
                        <span
                          className="rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider"
                          style={{
                            backgroundColor: `${activePillar === 'branding' ? '#c8960c' : '#0070f3'}15`,
                            color: activePillar === 'branding' ? '#c8960c' : '#0070f3',
                          }}
                        >
                          {service.category}
                        </span>
                        <span className="font-mono text-[10px] text-[var(--text-muted)]">
                          0{index + 1}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-semibold leading-snug text-[var(--text)]">
                        {service.name}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-[var(--text-muted)] sm:text-sm">
                        {service.description}
                      </p>
                      {service.bestFor && (
                        <p className="mt-auto pt-4 text-xs leading-relaxed text-[var(--text-muted)]">
                          <span className="font-semibold text-[var(--text)]">Best for: </span>
                          {service.bestFor}
                        </p>
                      )}
                    </article>
                  ))}
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-[var(--text-muted)]">
                    Looking for something specific? Explore the full service list and details.
                  </p>
                  <Link
                    href={`/services?brand=${activePillar}`}
                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors ${
                      activePillar === 'branding'
                        ? 'bg-[#c8960c] text-neutral-950 hover:bg-[#d9a514]'
                        : 'bg-[#0070f3] text-white hover:bg-[#0062d6]'
                    }`}
                  >
                    See all {activePillar === 'branding' ? 'Branding' : 'Signage'} services
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>

        </div>
      </section>

      {/* ── 4. HOW TOUCHLINE WORKS (Operational Pipeline) ─────────── */}
      <HowItWorks />

      {/* ── 4.5 THE SINGLE-SOURCE PROCUREMENT ADVANTAGE (Enterprise HCI) ─ */}
      <section className="section-py relative overflow-hidden border-y border-[var(--border)] bg-[var(--bg-soft)]">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="mb-8 flex flex-col gap-3 sm:mb-10 md:flex-row md:items-end md:justify-between md:gap-6">
              <div>
                <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-text)]">
                  Enterprise procurement
                </p>
                <h2 className="font-display text-3xl text-[var(--text)] sm:text-5xl">
                  Built for complex rollouts
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[var(--text-muted)] md:text-base">
                For procurement teams coordinating orders across product lines and departments.
              </p>
            </div>
          </Reveal>

          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {[
              {
                title: 'Coordinated sourcing',
                desc: 'Source branding, signage, gifts, and awards through one procurement contact.',
                color: '#c8960c',
              },
              {
                title: 'Consistent brand specifications',
                desc: 'Keep approved colors, artwork, and finishes consistent across products and sites.',
                color: '#0070f3',
              },
              {
                title: 'Procurement paperwork',
                desc: 'Itemized quotations and supporting documentation for tenders and bulk orders.',
                color: '#9B1B5A',
              },
              {
                title: 'Multi-site delivery planning',
                desc: 'Coordinate phased deliveries and installation handovers across locations.',
                color: '#9B2345',
              },
            ].map((adv) => (
              <div
                key={adv.title}
                className="flex h-full flex-col rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm transition-colors hover:border-white/20 sm:p-5"
              >
                <div className="mb-2 flex items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: adv.color }}
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-base font-semibold text-[var(--text)] sm:text-lg">
                    {adv.title}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                  {adv.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. SECTOR EXPERTISE (Who We Serve) ─────────────────────── */}
      <section className="section-py bg-[var(--bg)] border-b border-[var(--border)]">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="mb-8 grid gap-5 sm:mb-10 md:grid-cols-[minmax(0,1.15fr)_minmax(17rem,0.85fr)] md:items-end md:gap-10">
              <div>
                <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-text)]">
                  Who we serve
                </p>
                <h2 className="font-display text-3xl text-[var(--text)] sm:text-5xl">
                  Sectors We Support
                </h2>
              </div>
              <p className="max-w-lg text-sm leading-relaxed text-[var(--text-muted)] sm:text-base md:justify-self-end">
                We match branded merchandise, signage, and delivery planning to the needs of each team.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {CLIENT_SECTORS.map((sector) => (
              <Reveal key={sector.name}>
                <div className="h-full rounded-[var(--radius-md)] bg-[var(--bg-soft)] border border-[var(--border)] p-4 sm:p-5">
                  <h3 className="mb-2 font-display text-base text-[var(--text)] sm:text-lg lg:text-xl">{sector.name}</h3>
                  <p className="text-sm leading-relaxed text-[var(--text-muted)] lg:text-base">{sector.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── 6. QUOTE REQUEST ──────────────────────────────────────── */}
      <section id="fast-quote" className="section-py !scroll-mt-32 scroll-section border-b border-[var(--border)] bg-[var(--bg-soft)] md:!scroll-mt-16">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
              <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-text)]">
                Start a project
              </p>
              <h2 className="font-display text-3xl sm:text-5xl text-[var(--text)] mb-4">
                Request a Quote
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-muted)]">
                Share the essentials. Our team will follow up to confirm scope, timing, and pricing.
              </p>
            </div>
          </Reveal>

          <div className="max-w-3xl mx-auto">
            <FastQuoteWidget initialBrand="branding" />
          </div>
        </div>
      </section>

      {/* ── 7. DETAILED PROJECT CTA ────────────────────────────────── */}
      <section className="bg-[var(--bg)] py-10 sm:py-14">
        <div className="max-w-content mx-auto px-6">
          <Reveal>
            <div className="relative grid gap-6 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div
                className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[var(--accent)] opacity-[0.06] blur-3xl"
                aria-hidden="true"
              />
              <div className="relative z-10">
                <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-text)]">
                  Detailed quote
                </p>
                <h2 className="mb-3 font-display text-2xl leading-tight text-[var(--text)] sm:text-3xl">
                  Planning a complex rollout?
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                  For tenders, installations, and multi-site work, share quantities, timelines, and site requirements in a detailed brief.
                </p>
              </div>
              <div className="relative z-10 flex flex-col gap-3 sm:flex-row lg:justify-end">
                <Link
                  href="/book"
                  className="btn-primary inline-flex min-h-11 items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold shadow-lg shadow-[var(--accent)]/15"
                >
                  Send a Detailed Brief <span>→</span>
                </Link>
                <a
                  href="tel:+254700485400"
                  className="btn-secondary inline-flex min-h-11 items-center justify-center px-5 py-3 text-sm font-semibold"
                >
                  Call Touchline
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
