import { getBrandFromHeaders } from '@/lib/get-brand-server';
import { SolutionFinder } from '@/components/SolutionFinder';

export default function FindSolutionPage({
  searchParams,
}: {
  searchParams?: { brand?: string };
}) {
  const requestedBrand = searchParams?.brand;
  const brandFromHeader = getBrandFromHeaders();
  const initialDivision =
    requestedBrand === 'branding' || requestedBrand === 'signage'
      ? requestedBrand
      : brandFromHeader === 'branding' || brandFromHeader === 'signage'
        ? brandFromHeader
        : null;

  return <SolutionFinder initialDivision={initialDivision} />;
}
