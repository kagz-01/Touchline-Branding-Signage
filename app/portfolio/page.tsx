import { getBrandFromHeaders } from '@/lib/get-brand-server';
import { getBrand } from '@/config/brands';
import { PortfolioGallery } from '@/components/PortfolioGallery';
import { Testimonials } from '@/components/Testimonials';
import { CTASection } from '@/components/CTASection';
import { getPortfolioMediaForBrand } from '@/lib/portfolio-media';

export default async function PortfolioPage({ searchParams }: { searchParams?: { brand?: string } }) {
  const brandFromHeader = getBrandFromHeaders();
  const requestedBrand = searchParams?.brand;

  const effectiveBrandId: 'branding' | 'signage' =
    requestedBrand === 'signage'
      ? 'signage'
      : requestedBrand === 'branding' || requestedBrand === 'awards' || requestedBrand === 'all'
        ? 'branding'
        : brandFromHeader === 'signage'
          ? 'signage'
          : 'branding';
  const initialDivision =
    requestedBrand === 'all' ||
    requestedBrand === 'branding' ||
    requestedBrand === 'signage' ||
    requestedBrand === 'awards'
      ? requestedBrand
      : undefined;

  const brand = getBrand(effectiveBrandId);
  const items = await getPortfolioMediaForBrand(effectiveBrandId);
  const isAllDivisions = initialDivision === 'all';
  const isSignage = effectiveBrandId === 'signage' && !isAllDivisions;
  const divisionLabel =
    initialDivision === 'awards'
      ? 'awards & recognition'
      : isSignage
      ? 'signage & fabrication'
      : 'branding & merchandise';

  return (
    <>
      <div className="relative pt-20 pb-8 overflow-hidden grad-hero-subtle border-b border-[var(--border)]">
        <div className="max-w-content mx-auto px-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent)]/10 text-[var(--accent-text)] font-mono text-xs uppercase tracking-widest mb-4">
            {isAllDivisions
              ? 'Signage, Branding & Awards'
              : initialDivision === 'awards'
              ? 'Awards & Recognition'
              : isSignage
              ? 'Signage & Architectural Installations'
              : 'Branding, Uniforms & Tender Sourcing'}
          </div>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-[var(--text)] mb-4 tracking-tight">
            {isAllDivisions ? (
              <>
                Proven execution across <span className="grad-text">commercial Kenya.</span>
              </>
            ) : (
              <>
                Proven {divisionLabel} across <span className="grad-text">commercial Kenya.</span>
              </>
            )}
          </h1>
          <p className="text-base md:text-lg text-[var(--text-muted)] max-w-2xl leading-relaxed">
            {isAllDivisions
              ? 'Explore verified case studies across corporate banking, county tenders, industrial warehousing, and retail chains. Click any project to inspect its physical engineering and material specifications.'
              : initialDivision === 'awards'
              ? 'Explore verified awards and recognition projects for corporate, public-sector, and institutional clients. Open a project to inspect the design, materials, and delivery details.'
              : isSignage
              ? 'Explore verified signage and fabrication projects across commercial, public-sector, and retail spaces. Open a project to inspect its materials, engineering, and delivery details.'
              : 'Explore verified branding and merchandise projects across corporate, public-sector, and retail clients. Open a project to inspect its materials, customization, and delivery details.'}
          </p>
        </div>
      </div>

      <PortfolioGallery brand={brand} items={items} initialDivision={initialDivision} />
      <Testimonials brand={brand} />
      <CTASection brand={brand} />
    </>
  );
}
