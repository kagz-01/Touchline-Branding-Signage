'use client';

import React from 'react';
import Image from 'next/image';

interface ClientItem {
  id: string;
  name: string;
  logo: string;
  width: number;
  height: number;
  aspectClass?: string;
}

const TRACK_ONE: ClientItem[] = [
  {
    id: 'krcs',
    name: 'Kenya Red Cross',
    logo: '/logos/clients/krcs.png',
    width: 140,
    height: 48,
  },
  {
    id: 'kpa',
    name: 'Kenya Ports Authority',
    logo: '/logos/clients/kpa.png',
    width: 110,
    height: 48,
  },
  {
    id: 'kerra',
    name: 'KeRRA Kenya',
    logo: '/logos/clients/kerra.png',
    width: 130,
    height: 48,
  },
  {
    id: 'jkuat',
    name: 'JKUAT University',
    logo: '/logos/clients/jkuat.png',
    width: 110,
    height: 48,
  },
  {
    id: 'ca',
    name: 'Communications Authority of Kenya',
    logo: '/logos/clients/ca.jpg',
    width: 140,
    height: 48,
  },
  {
    id: 'tracktrace',
    name: 'Track & Trace Solutions',
    logo: '/logos/clients/tracktrace.svg',
    width: 150,
    height: 48,
  },
];

const TRACK_TWO: ClientItem[] = [
  {
    id: 'familybank',
    name: 'Family Bank Kenya',
    logo: '/logos/clients/familybank.jpg',
    width: 150,
    height: 48,
  },
  {
    id: 'bic',
    name: 'BIC East Africa',
    logo: '/logos/clients/bic.svg',
    width: 100,
    height: 48,
  },
  {
    id: 'amara',
    name: 'Amara Realty',
    logo: '/logos/clients/amara.svg',
    width: 140,
    height: 48,
  },
  {
    id: 'whrb',
    name: 'WHRB HUB',
    logo: '/logos/clients/whrb.svg',
    width: 140,
    height: 48,
  },
  {
    id: 'allied',
    name: 'Allied Services',
    logo: '/logos/clients/allied.svg',
    width: 150,
    height: 48,
  },
  {
    id: 'krcs-2',
    name: 'Kenya Red Cross',
    logo: '/logos/clients/krcs.png',
    width: 140,
    height: 48,
  },
  {
    id: 'kpa-2',
    name: 'Kenya Ports Authority',
    logo: '/logos/clients/kpa.png',
    width: 110,
    height: 48,
  },
];

const CLIENTS = Array.from(
  new Map([...TRACK_ONE, ...TRACK_TWO].map((client) => [client.logo, client] as const)).values()
);

function LogoCard({ client }: { client: ClientItem }) {
  return (
    <div
      title={client.name}
      className="group shrink-0 h-12 sm:h-14 px-4 sm:px-6 rounded-xl bg-white border border-neutral-200 dark:border-white/10 shadow-xs hover:shadow-md flex items-center justify-center transition-all duration-300 hover:scale-105 select-none"
    >
      <div className="relative h-7 sm:h-8 w-auto min-w-[70px] max-w-[130px] flex items-center justify-center filter grayscale opacity-75 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300">
        <Image
          src={client.logo}
          alt={`${client.name} official logo`}
          width={client.width}
          height={client.height}
          className="h-full w-auto object-contain max-h-7 sm:max-h-8"
          priority={false}
          unoptimized
        />
      </div>
    </div>
  );
}

export function ClientTrustMarquee() {
  return (
    <section
      aria-label="Trusted by Kenya's Public Authorities, Universities and Enterprises"
      className="relative overflow-hidden border-y border-[var(--border)] bg-[var(--surface)]/30 py-6 backdrop-blur-sm select-none sm:py-10"
    >
      {/* ── Cinematic Edge Fade Overlays ──────────────────────────── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-36 z-20"
        style={{ background: 'linear-gradient(to right, var(--bg) 0%, transparent 100%)' }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-36 z-20"
        style={{ background: 'linear-gradient(to left, var(--bg) 0%, transparent 100%)' }}
      />

      {/* ── Section Title ─────────────────────────────────────────── */}
      <div className="relative z-10 max-w-content mx-auto px-4 sm:px-6 text-center mb-4 sm:mb-6">
        <p className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.25em] text-[var(--text-muted)] font-semibold">
          Trusted by Kenya&apos;s Public Authorities, Universities &amp; Leading Enterprises
        </p>
      </div>

      <div className="client-marquee-viewport flex overflow-hidden">
        <div className="animate-marquee-left flex w-max items-center py-1">
          {[false, true].map((isClone) => (
            <div
              key={isClone ? 'clone' : 'clients'}
              aria-hidden={isClone || undefined}
              className={`flex shrink-0 items-center gap-4 pr-4 sm:gap-6 sm:pr-6 ${
                isClone ? 'client-marquee-clone' : ''
              }`}
            >
              {CLIENTS.map((client) => (
                <LogoCard key={`${isClone ? 'clone-' : ''}${client.id}`} client={client} />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ── SEO Schema Microdata ──────────────────────────────────── */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Touchline Group',
            url: 'https://touchlineltd.co.ke',
            description:
              'Touchline Group provides branding, merchandise, architectural signage, and awards for projects across 14+ counties in Kenya.',
            hasMember: CLIENTS.map((c) => ({
              '@type': 'Organization',
              name: c.name,
            })),
          }),
        }}
      />
    </section>
  );
}
