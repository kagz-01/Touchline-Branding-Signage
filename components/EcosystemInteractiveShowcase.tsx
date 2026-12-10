'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Reveal } from './Reveal';
import { Logo } from './Logo';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '@/lib/whatsapp';

type DivisionTab = 'branding' | 'signage' | 'giftshop' | 'awards';

interface ShowcaseItem {
  id: string;
  name: string;
  category: string;
  image: string;
  specs: string[];
  badge: string;
}

const DIVISION_DATA: Record<
  DivisionTab,
  {
    title: string;
    subtitle: string;
    tagline: string;
    domain: string;
    url: string;
    accentColor: string;
    borderGlow: string;
    items: ShowcaseItem[];
  }
> = {
  branding: {
    title: 'Touchline Branding',
    subtitle: 'Commercial Apparel, Uniforms & Merchandise',
    tagline: 'The merchandise people carry into the boardroom, worksite, and street.',
    domain: 'branding.touchlineltd.co.ke',
    url: '/branding',
    accentColor: '#c8960c',
    borderGlow: 'hover:border-[#c8960c]/70',
    items: [
      {
        id: 'POL-001',
        name: 'Executive Pique Cotton Polo',
        category: 'Corporate Apparel',
        image: '/images/branding/apparel-executive-polo.webp',
        specs: ['Heavy Pique Cotton', 'High-Density Embroidery', 'Anti-Curl Reinforced Collar'],
        badge: 'Best Seller',
      },
      {
        id: 'SET-195',
        name: 'Executive VIP Onboarding Set',
        category: 'Corporate Gift Sets',
        image: '/images/branding/gift-executive-vip-set.webp',
        specs: ['Debossed Leather Journal', 'Thermal Vacuum Flask', 'Soft-Touch Stylus Pen'],
        badge: 'VIP Onboarding',
      },
      {
        id: 'SET-207',
        name: 'Luxury Leatherette Desk Collection',
        category: 'Desk & Office',
        image: '/images/branding/gift-luxury-leather-desk.webp',
        specs: ['Gold Foil Inlay Branding', 'Matching Business Card Case', 'Custom Rigid Gift Box'],
        badge: 'Executive Desk',
      },
      {
        id: 'SET-254',
        name: 'Premium Tech & Hydration Set',
        category: 'Tech & Lifestyle',
        image: '/images/branding/gift-tech-hydration-set.webp',
        specs: ['Matte Black Thermal Flask', 'Wireless Charging Pad', 'Custom High-Density Foam Cutout'],
        badge: 'Modern Tech',
      },
    ],
  },
  signage: {
    title: 'Touchline Signage',
    subtitle: 'Architectural Signs, 3D Letters & Lightboxes',
    tagline: 'The structural installations that command authority and guide customer traffic.',
    domain: 'signage.touchlineltd.co.ke',
    url: '/signage',
    accentColor: '#0070f3',
    borderGlow: 'hover:border-[#0070f3]/70',
    items: [
      {
        id: 'SIG-3D',
        name: '3D Front-Lit Channel Letters',
        category: 'Architectural Facade',
        image: '/images/signage/3d-channel-letters.webp',
        specs: ['Laser-Cut Stainless Returns', 'Cast Optical Diffusing Acrylic', 'LED Backing'],
        badge: 'Commercial Facade',
      },
      {
        id: 'SIG-BOX',
        name: 'Architectural Fabric & LED Lightbox',
        category: 'Storefront & Interior',
        image: '/images/signage/architectural-fabric-lightbox.webp',
        specs: ['Heavy Extruded Aluminum Frame', 'Even Edge-Lit Illumination', 'Silicone Edge Tension Graphic (SEG)'],
        badge: 'Storefront Lightbox',
      },
      {
        id: 'SIG-PYLON',
        name: 'High-Rise Monolith & Pylon Sign',
        category: 'Highway & Monument',
        image: '/images/signage/highway-monolith-pylon.webp',
        specs: ['Internal Structural RHS Steel', 'Wind-Load Engineering', 'Day/Night Dual Luminescence'],
        badge: 'Monument Pylon',
      },
      {
        id: 'SIG-WAY',
        name: 'Corporate Directory & Wayfinding Totem',
        category: 'Campus & Wayfinding',
        image: '/images/signage/wayfinding-totem.webp',
        specs: ['Modular Anodized Aluminum Profile', 'Tactile Directional Graphics', 'Weatherproof Standoff Base'],
        badge: 'Directional',
      },
    ],
  },
  giftshop: {
    title: 'TouchGiftShop',
    subtitle: 'Curated Hampers & Executive Gifting',
    tagline: 'Kenya’s premium gift delivery platform: Pool a Gift™ group funds, Build a Hamper studio, and photo-proof dispatch.',
    domain: 'touchgiftshop.co.ke',
    url: 'https://touchgiftshop.co.ke',
    accentColor: '#9B1B5A',
    borderGlow: 'hover:border-[#9B1B5A]/70',
    items: [
      {
        id: 'TGS-POOL',
        name: 'Pool a Gift™ Celebration Hamper Suite',
        category: 'Group Contributions',
        image: '/images/giftshop/giftshop-celebration-hamper.webp',
        specs: ['Shared Contributor Link & Live Ledger', 'Automated M-Pesa Group Pooling', 'Surprise Digital QR Unwrapping Note'],
        badge: 'Pool a Gift™',
      },
      {
        id: 'TGS-BOX',
        name: 'Build a Hamper™ Luxury Executive Suite',
        category: 'Modular Curation',
        image: '/images/giftshop/giftshop-luxury-trio-box.webp',
        specs: ['Bespoke Component Selection Studio', 'Handcrafted Keepsake Box', 'Wax-Sealed Custom Card Note'],
        badge: 'Build a Hamper',
      },
      {
        id: 'TGS-HMP',
        name: 'Curated Wellness & Luxury Perfume Hamper',
        category: 'Curated Hampers',
        image: '/images/giftshop/giftshop-curated-perfume-hamper.webp',
        specs: ['Imported Luxury Fragrance Pairing', 'Photo-Proof Sent to Buyer Before Dispatch', 'Anonymous Sender Toggle Available'],
        badge: 'Photo-Proof Verified',
      },
      {
        id: 'TGS-PKG',
        name: 'Corporate Portal Milestone & Onboarding Packs',
        category: 'Corporate Accounts',
        image: '/images/giftshop/giftshop-executive-packaging.webp',
        specs: ['Recipient Confirms Address via WhatsApp', 'Automated Birthday & Milestone Gifting', 'Corporate Order Support'],
        badge: 'Corporate Portal',
      },
    ],
  },
  awards: {
    title: 'Touchline Awards Nairobi',
    subtitle: 'Optical Crystal, Trophies & Recognition Plaques',
    tagline: 'Recognition worth remembering. Tuzo zinazostahili kukumbukwa.',
    domain: 'awards.touchlineltd.co.ke',
    url: 'https://awards.touchlineltd.co.ke',
    accentColor: '#9B2345',
    borderGlow: 'hover:border-[#9B2345]/70',
    items: [
      {
        id: 'AWD-004',
        name: 'Prismara Crystal Recognition Pillar',
        category: 'Optical Crystal',
        image: '/images/awards/prismara-crystal-pillar.webp',
        specs: ['Optical K9 Lead-Free Crystal', 'Sub-Surface 3D Laser Etch', 'Diamond-Beveled Facets & Weighted Base'],
        badge: 'Excellence Award',
      },
      {
        id: 'AWD-008',
        name: 'KNY-16 Ascendant Crystal Tower',
        category: 'Crystal Towers',
        image: '/images/awards/ascendant-crystal-tower.webp',
        specs: ['Multi-Faceted Monolith Architecture', 'High-Refraction Pristine Clarity', 'Deep Sandblast Frost Inscription'],
        badge: 'Leadership Tower',
      },
      {
        id: 'AWD-027',
        name: 'Prestige Flame Achievement Award',
        category: 'Architectural Flame',
        image: '/images/awards/prestige-flame-trophy.webp',
        specs: ['Dual-Tone Amber Glass Flame Contour', 'Hand-Polished Contour Cut', 'Solid Optical Black Crystal Pedestal'],
        badge: 'Distinguished Service',
      },
      {
        id: 'AWD-098',
        name: 'African Teak & Float Glass Plaque',
        category: 'Timber Plaques',
        image: '/images/awards/african-teak-glass-plaque.webp',
        specs: ['Kiln-Dried Sustainable African Hardwood', 'Mounted Beveled Float Glass Shield', 'Laser Rotary Cut Lettering'],
        badge: 'Board & Long Service',
      },
    ],
  },
};

const DIVISION_TABS: { id: DivisionTab; num: string; label: string; color: string }[] = [
  { id: 'branding', num: '01', label: 'Branding & Apparel', color: '#c8960c' },
  { id: 'signage', num: '02', label: 'Architectural Signs', color: '#0070f3' },
  { id: 'giftshop', num: '03', label: 'TouchGiftShop', color: '#9B1B5A' },
  { id: 'awards', num: '04', label: 'Touchline Awards', color: '#9B2345' },
];

const MATERIALS_LAB = [
  {
    name: 'K9 Optical Crystal',
    division: 'Touchline Awards',
    rating: 'Optical Clarity',
    specs: 'Diamond polished surfaces, scratch-resistant surface hardness, 3D sub-surface laser focal points.',
    iconColor: '#eab308',
  },
  {
    name: 'African Hardwood & Teak',
    division: 'Touchline Awards & Merch',
    rating: 'Kiln-Dried Hardwood',
    specs: 'Kiln-dried sustainable hardwood, hand-waxed matte sheen, deep contrast laser engraving.',
    iconColor: '#d4a017',
  },
  {
    name: 'Cast 304 Stainless Steel',
    division: 'Touchline Signage',
    rating: 'Marine-Grade Weatherproof',
    specs: 'Non-corrosive facade returns, fiber laser micro-cutting, argon welded structural reinforcement.',
    iconColor: '#0070f3',
  },
  {
    name: '18/8 Double-Wall Steel',
    division: 'Touchline Branding & Gifts',
    rating: 'Vacuum Insulation',
    specs: 'BPA-free vacuum insulated core, matte powder-coat exterior, seamless laser engraving.',
    iconColor: '#9B1B5A',
  },
];

export function EcosystemInteractiveShowcase() {
  const [activeTab, setActiveTab] = useState<DivisionTab>('branding');
  const [mobileOpenTab, setMobileOpenTab] = useState<DivisionTab | null>('branding');
  const [previewItem, setPreviewItem] = useState<ShowcaseItem | null>(null);

  const current = DIVISION_DATA[activeTab];

  return (
    <section id="hub-work" className="section-py bg-[var(--bg)] border-b border-[var(--border)] relative overflow-hidden">
      <div className="max-w-content mx-auto px-6">
        {/* Section Header */}
        <Reveal>
          <div className="mb-8 grid gap-5 sm:mb-10 md:grid-cols-[minmax(0,1.2fr)_minmax(16rem,0.8fr)] md:items-end md:gap-10">
            <div>
              <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-text)]">
                Four divisions · one group
              </p>
              <h2 className="font-display text-3xl sm:text-5xl text-[var(--text)]">
                Explore The Physical Brand Ecosystem
              </h2>
            </div>
            <p className="max-w-lg text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
              Explore what each team makes, how it is produced, and examples of finished work.
            </p>
          </div>
        </Reveal>

        {/* Mobile: keep each division's promise and examples together. */}
        <div className="mb-6 space-y-3 lg:hidden">
          {DIVISION_TABS.map((tab) => {
            const division = DIVISION_DATA[tab.id];
            const isOpen = mobileOpenTab === tab.id;

            return (
              <article
                key={tab.id}
                className="overflow-hidden rounded-2xl border bg-[var(--surface)] transition-colors"
                style={{ borderColor: isOpen ? tab.color : 'var(--border)' }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`hub-work-mobile-${tab.id}-panel`}
                  onClick={() => {
                    setMobileOpenTab(isOpen ? null : tab.id);
                    if (!isOpen) setActiveTab(tab.id);
                  }}
                  className="flex min-h-20 w-full items-center gap-3 p-4 text-left"
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold"
                    style={{ backgroundColor: `${tab.color}18`, color: tab.color }}
                    aria-hidden="true"
                  >
                    {tab.num}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-base font-semibold text-[var(--text)]">
                      {tab.label}
                    </span>
                    <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-[var(--text-muted)]">
                      {division.tagline}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 text-lg text-[var(--text-muted)] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  >
                    ⌄
                  </span>
                </button>

                <div
                  id={`hub-work-mobile-${tab.id}-panel`}
                  hidden={!isOpen}
                  className="border-t border-[var(--border)] px-4 pb-4 pt-3"
                >
                  <div className="mb-3 flex flex-col gap-1">
                    <span
                      className="font-mono text-[10px] font-semibold uppercase tracking-wider"
                      style={{ color: tab.color }}
                    >
                      {division.subtitle}
                    </span>
                    <span className="font-mono text-[9px] text-[var(--text-muted)]">
                      {division.domain}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {division.items.slice(0, 2).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="min-w-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)] text-left"
                      >
                        <div className="relative aspect-[4/3] w-full bg-black/5 dark:bg-black/30">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="(max-width: 640px) 42vw, 220px"
                            className="object-contain p-2"
                          />
                        </div>
                        <span className="block px-2.5 pb-2.5 pt-2">
                          <span
                            className="block truncate font-mono text-[9px] font-semibold uppercase"
                            style={{ color: tab.color }}
                          >
                            {item.category}
                          </span>
                          <span className="mt-1 block line-clamp-2 text-xs font-semibold leading-snug text-[var(--text)]">
                            {item.name}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-end gap-3">
                    <a
                      href={division.url}
                      target={division.url.startsWith('http') ? '_blank' : undefined}
                      rel={division.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-xs font-semibold text-neutral-950"
                      style={{ backgroundColor: tab.color }}
                    >
                      Explore {division.title} <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Desktop: retain the four-division tabbed showcase. */}
        <div className="hidden lg:block">
          <Reveal delay={60}>
            <div role="tablist" aria-label="Explore Touchline divisions" className="mb-10 grid grid-cols-4 gap-3">
              {DIVISION_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`hub-work-${tab.id}-tab`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="hub-work-division-panel"
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(event) => {
                      const currentIndex = DIVISION_TABS.findIndex((entry) => entry.id === tab.id);
                      const nextIndex = event.key === 'ArrowRight' || event.key === 'ArrowDown'
                        ? (currentIndex + 1) % DIVISION_TABS.length
                        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
                        ? (currentIndex - 1 + DIVISION_TABS.length) % DIVISION_TABS.length
                        : event.key === 'Home'
                        ? 0
                        : event.key === 'End'
                        ? DIVISION_TABS.length - 1
                        : -1;
                      if (nextIndex < 0) return;
                      event.preventDefault();
                      const nextTab = DIVISION_TABS[nextIndex];
                      setActiveTab(nextTab.id);
                      document.getElementById(`hub-work-${nextTab.id}-tab`)?.focus();
                    }}
                    className={`p-4 rounded-xl text-left border transition-all duration-300 relative overflow-hidden ${
                      isActive
                        ? 'bg-[var(--surface)] shadow-lg'
                        : 'bg-[var(--bg-soft)] border-[var(--border)] hover:border-white/20 opacity-80 hover:opacity-100'
                    }`}
                    style={{ borderColor: isActive ? tab.color : undefined }}
                  >
                    {isActive && (
                      <div className="absolute left-0 right-0 top-0 h-1" style={{ backgroundColor: tab.color }} />
                    )}
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider" style={{ color: tab.color }}>
                        DIV {tab.num}
                      </span>
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: tab.color,
                          boxShadow: isActive ? `0 0 10px ${tab.color}` : 'none',
                        }}
                      />
                    </div>
                    <div className="truncate font-display text-base font-semibold text-[var(--text)]">
                      {tab.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </Reveal>

          <div
            id="hub-work-division-panel"
            role="tabpanel"
            aria-labelledby={`hub-work-${activeTab}-tab`}
            tabIndex={0}
          >
            <div className="relative mb-8 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:mb-10 sm:p-8">
              <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-10">
                <div className="min-w-0">
                  <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span
                      className="font-mono text-[10px] font-semibold uppercase tracking-wider sm:text-[11px]"
                      style={{ color: current.accentColor }}
                    >
                      {current.subtitle}
                    </span>
                    <span className="hidden text-[var(--text-muted)] sm:inline">·</span>
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">{current.domain}</span>
                  </div>
                  {activeTab === 'giftshop' ? (
                    <div className="mb-3"><Logo brand="giftshop" className="h-9 w-auto sm:h-11" /></div>
                  ) : activeTab === 'awards' ? (
                    <div className="mb-3"><Logo brand="awards" className="h-8 w-auto sm:h-9" /></div>
                  ) : (
                    <h3 className="mb-3 font-display text-2xl leading-tight text-[var(--text)] sm:text-3xl">{current.title}</h3>
                  )}
                  <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">{current.tagline}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-5 md:min-w-[17rem] md:flex-col md:items-end md:border-l md:border-t-0 md:pl-8 md:pt-0">
                  <a
                    href={current.url}
                    target={current.url.startsWith('http') ? '_blank' : undefined}
                    rel={current.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="flex min-h-11 items-center gap-1.5 rounded-xl px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-wider text-neutral-950 shadow-md transition-all hover:scale-105"
                    style={{ backgroundColor: current.accentColor }}
                  >
                    Launch {current.title} <span>↗</span>
                  </a>
                  <span className="font-mono text-xs text-[var(--text-muted)]">Direct Division Portal</span>
                </div>
              </div>
            </div>

            <div className="mb-14 grid grid-cols-2 gap-5 lg:grid-cols-4">
              {current.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  aria-label={`Inspect specifications for ${item.name}`}
                  className="card-surface group relative flex w-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border)] p-4 text-left transition-all duration-300 hover:border-white/30 hover:shadow-xl"
                >
                  <div className="relative mb-2.5 flex h-32 w-full items-center justify-center overflow-hidden rounded-xl border border-[var(--border)] bg-black/5 p-2 dark:bg-black/30 sm:mb-3.5 sm:h-52">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-contain p-2 group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute left-2 top-2 rounded border border-white/10 bg-black/75 px-1.5 py-0.5 font-mono text-[8px] text-white/90 backdrop-blur-md sm:px-2 sm:text-[9px]">
                      {item.id}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <span
                        className="truncate font-mono text-[9px] font-semibold uppercase sm:text-[10px]"
                        style={{ color: current.accentColor }}
                      >
                        {item.category}
                      </span>
                      <span className="shrink-0 font-mono text-[9px] text-[var(--text-muted)] sm:text-[10px]">
                        {item.badge}
                      </span>
                    </div>
                    <h4 className="mb-1.5 line-clamp-1 font-display text-xs leading-snug text-[var(--text)] transition-colors group-hover:text-[var(--accent-text)] sm:mb-2 sm:text-base">
                      {item.name}
                    </h4>
                    <div className="mb-2.5 space-y-0.5 sm:mb-3 sm:space-y-1">
                      {item.specs.slice(0, 2).map((spec) => (
                        <div
                          key={spec}
                          className="flex items-center gap-1 truncate text-[10px] text-[var(--text-muted)] sm:gap-1.5 sm:text-[11px]"
                        >
                          <span className="text-emerald-500">✓</span>
                          <span>{spec}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[var(--border)] pt-2 sm:pt-2.5">
                    <span className="flex items-center gap-1 text-[10px] font-semibold text-[var(--text)] transition-all group-hover:gap-2 sm:text-[11px]">
                      Inspect Spec <span>→</span>
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">Click to Zoom</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Materials & Industrial Certification Strip ───────────── */}
        <div className="hidden rounded-2xl border border-[var(--border)] bg-[var(--bg-soft)] p-6 lg:block">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 pb-4 border-b border-[var(--border)] gap-2">
            <div>
              <h4 className="font-display text-lg text-[var(--text)]">
                Industrial Substrates &amp; Tested Materials
              </h4>
            </div>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              No Subcontracted Ambiguity
            </span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MATERIALS_LAB.map((mat) => (
              <div
                key={mat.name}
                className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: mat.iconColor }}
                    />
                    <div className="font-display text-sm font-semibold text-[var(--text)]">
                      {mat.name}
                    </div>
                  </div>
                  <div className="text-[10px] font-mono text-[var(--text-muted)] mb-2">
                    {mat.division}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-3">
                    {mat.specs}
                  </p>
                </div>
                <div className="pt-2 border-t border-[var(--border)]">
                  <span className="text-[10px] font-mono text-emerald-500 font-semibold">
                    ✓ {mat.rating}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-soft)] p-4 lg:hidden">
          <h3 className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Tested materials
          </h3>
          <ul className="flex flex-wrap gap-2">
            {MATERIALS_LAB.map((mat) => (
              <li
                key={mat.name}
                className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs text-[var(--text)]"
              >
                {mat.name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── Zoom Preview Lightbox ─────────────────────────────────── */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="bg-[#0b0e14] border border-white/20 rounded-2xl max-w-xl w-full p-6 text-white relative shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setPreviewItem(null)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white font-mono text-xs px-2 py-1 rounded bg-white/10"
            >
              ✕ CLOSE
            </button>

            <div className="relative h-64 w-full rounded-xl overflow-hidden bg-black/50 border border-white/10 mb-4 flex items-center justify-center">
              <Image
                src={previewItem.image}
                alt={previewItem.name}
                fill
                className="object-contain p-3"
              />
            </div>

            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs uppercase tracking-wider text-[#d4a017]">
                {previewItem.category}
              </span>
              <span className="font-mono text-xs text-neutral-400">{previewItem.id}</span>
            </div>

            <h3 className="font-display text-2xl mb-2">{previewItem.name}</h3>

            <div className="space-y-1.5 mb-6">
              {previewItem.specs.map((s) => (
                <div key={s} className="flex items-center gap-2 text-xs text-neutral-300">
                  <span className="text-emerald-400">✓</span> {s}
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <a
                href={current.url}
                target={current.url.startsWith('http') ? '_blank' : undefined}
                rel={current.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="btn-primary flex-1 py-3 text-center text-xs font-semibold rounded-xl"
              >
                Inquire via {current.title} <span>→</span>
              </a>
              <a
                href={buildWhatsAppUrl(
                  buildWhatsAppMessage(`I'm interested in ${previewItem.name} (code ${previewItem.id}). Please share details and pricing.`),
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-3 rounded-xl text-xs font-medium bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-all"
              >
                WhatsApp Desk
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
