'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import type { HeroSlide } from './DivisionHeroShowcase';

export function BrandingHeroSlideshow({ slides }: { slides: HeroSlide[] }) {
  const [heroIdx, setHeroIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState<number | null>(null);

  useEffect(() => {
    if (slides.length <= 1) return;
    const t = setInterval(() => {
      setHeroIdx((i) => {
        setPrevIdx(i);
        return (i + 1) % slides.length;
      });
    }, 4500);
    return () => clearInterval(t);
  }, [slides.length]);

  const nextIdx = slides.length > 1 ? (heroIdx + 1) % slides.length : null;
  const visibleIndices = Array.from(
    new Set(
      [prevIdx, heroIdx, nextIdx].filter(
        (idx): idx is number => idx !== null && idx >= 0 && idx < slides.length
      )
    )
  );

  return (
    <div className="hidden lg:block relative w-1/2 shrink-0 overflow-hidden bg-black">
      {visibleIndices.map((idx) => {
        const slide = slides[idx];
        return (
          <div
            key={slide.image}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              idx === heroIdx ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <Image
              src={slide.image}
              alt={slide.title}
              fill
              className="object-cover"
              sizes="50vw"
              priority={idx === 0}
              loading={idx === 0 ? 'eager' : 'lazy'}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="absolute bottom-8 left-8 right-8 z-20">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#c8960c] animate-ping" />
                <span className="font-mono text-[10px] text-[#d4a017] uppercase tracking-widest font-semibold">
                  {slide.badge}
                </span>
              </div>
              <div className="text-white font-display text-xl font-bold leading-tight mb-1">{slide.title}</div>
              <div className="text-neutral-400 text-xs font-mono">{slide.specs}</div>
            </div>
          </div>
        );
      })}
      <div className="absolute top-6 right-6 z-20 flex flex-col gap-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => {
              setPrevIdx(heroIdx);
              setHeroIdx(idx);
            }}
            className={`w-1.5 rounded-full transition-all duration-300 ${
              idx === heroIdx ? 'h-6 bg-[#c8960c]' : 'h-1.5 bg-white/30 hover:bg-white/60'
            }`}
            aria-label={`Show slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
