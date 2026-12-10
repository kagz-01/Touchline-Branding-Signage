export type SolutionDivision = 'branding' | 'signage';
export type SolutionDivisionChoice = SolutionDivision | 'both';
export type SolutionNeed =
  | 'apparel'
  | 'corporate-gifts'
  | 'event-merchandise'
  | 'bulk-branding'
  | 'storefront-signage'
  | 'wayfinding'
  | 'vehicle-graphics'
  | 'event-displays';
export type ProjectScope = 'single' | 'multi-site' | 'event-tender' | 'undecided';

export interface SolutionNeedOption {
  id: SolutionNeed;
  division: SolutionDivision;
  label: string;
  description: string;
}

export interface SolutionRecommendation {
  id: SolutionNeed;
  division: SolutionDivision;
  title: string;
  service: string;
  image: string;
  description: string;
  bestFor: string;
  confirm: string;
}

export const SOLUTION_NEEDS: SolutionNeedOption[] = [
  {
    id: 'apparel',
    division: 'branding',
    label: 'Staff apparel & uniforms',
    description: 'Uniforms and apparel branded for teams and daily wear.',
  },
  {
    id: 'corporate-gifts',
    division: 'branding',
    label: 'Corporate gifts',
    description: 'Gift sets and branded items for clients or staff.',
  },
  {
    id: 'event-merchandise',
    division: 'branding',
    label: 'Event merchandise',
    description: 'Bags and branded items for conferences or campaigns.',
  },
  {
    id: 'bulk-branding',
    division: 'branding',
    label: 'Bulk or tender supply',
    description: 'A larger merchandise or apparel requirement.',
  },
  {
    id: 'storefront-signage',
    division: 'signage',
    label: 'Storefront or building signs',
    description: 'Fascia, illuminated signs, or building identification.',
  },
  {
    id: 'wayfinding',
    division: 'signage',
    label: 'Wayfinding & directories',
    description: 'Help people navigate a building, site, or campus.',
  },
  {
    id: 'vehicle-graphics',
    division: 'signage',
    label: 'Vehicle or surface graphics',
    description: 'Vinyl graphics for fleets, windows, or other surfaces.',
  },
  {
    id: 'event-displays',
    division: 'signage',
    label: 'Event displays',
    description: 'Banners and portable display graphics for events.',
  },
];

export const SOLUTION_RECOMMENDATIONS: SolutionRecommendation[] = [
  {
    id: 'apparel',
    division: 'branding',
    title: 'Branded staff apparel',
    service: 'Embroidery',
    image: '/images/branding/catalog/apparel-01.webp',
    description: 'Explore uniform and apparel options, then confirm garment, branding method, sizes, and quantities with the team.',
    bestFor: 'Staff uniforms, team apparel, and repeat wear.',
    confirm: 'Garment choice, size breakdown, branding method, and quantity.',
  },
  {
    id: 'corporate-gifts',
    division: 'branding',
    title: 'Corporate gifts & gift sets',
    service: 'Corporate Gift Sets',
    image: '/images/branding/catalog/set-001.webp',
    description: 'Coordinate branded gifts for client appreciation, staff recognition, or milestone moments.',
    bestFor: 'Client gifting, staff recognition, and executive gifts.',
    confirm: 'Recipients, budget range, item selection, and branding.',
  },
  {
    id: 'event-merchandise',
    division: 'branding',
    title: 'Branded event merchandise',
    service: 'Bags & Totes',
    image: '/images/branding/catalog/bag-069.webp',
    description: 'Plan useful branded merchandise for conferences, launches, and promotional events.',
    bestFor: 'Conference packs, launches, and campaign giveaways.',
    confirm: 'Event date, audience, quantities, and preferred items.',
  },
  {
    id: 'bulk-branding',
    division: 'branding',
    title: 'Bulk or tender merchandise',
    service: 'County & Government Tenders',
    image: '/images/branding/catalog/apparel-02.webp',
    description: 'Discuss a larger supply requirement and align items, quantities, branding, and delivery stages.',
    bestFor: 'Bulk orders, tender requirements, and phased delivery.',
    confirm: 'Specification, quantities, compliance documents, and delivery schedule.',
  },
  {
    id: 'storefront-signage',
    division: 'signage',
    title: 'Storefront & building signage',
    service: 'Channel Letters (3D)',
    image: '/images/signage/3d-channel-letters.webp',
    description: 'Review sign formats for a storefront or building, including illumination and installation needs.',
    bestFor: 'Shopfronts, offices, and building identification.',
    confirm: 'Site measurements, visibility, power, materials, and installation.',
  },
  {
    id: 'wayfinding',
    division: 'signage',
    title: 'Wayfinding & directories',
    service: 'Wayfinding & Directional',
    image: '/images/signage/catalog/direction-signs-01.webp',
    description: 'Plan a clear set of directional signs and directories for a building or wider site.',
    bestFor: 'Campuses, hospitals, offices, and multi-floor buildings.',
    confirm: 'Site plan, visitor routes, sign locations, and accessibility needs.',
  },
  {
    id: 'vehicle-graphics',
    division: 'signage',
    title: 'Vehicle & surface graphics',
    service: 'Vehicle Wraps',
    image: '/images/signage/catalog/stickers-01.webp',
    description: 'Explore vinyl graphics for vehicles, windows, and other suitable surfaces.',
    bestFor: 'Fleet visibility, storefront windows, and surface branding.',
    confirm: 'Surface condition, vehicle models, coverage, artwork, and finish.',
  },
  {
    id: 'event-displays',
    division: 'signage',
    title: 'Event banners & displays',
    service: 'Banner & Flag Printing',
    image: '/images/signage/catalog/banner-01.webp',
    description: 'Consider portable or large-format graphics for an event, campaign, or exhibition.',
    bestFor: 'Trade events, campaign entrances, and temporary displays.',
    confirm: 'Display location, dimensions, event date, and indoor/outdoor use.',
  },
];

export const PROJECT_SCOPES: { id: ProjectScope; label: string; description: string }[] = [
  { id: 'single', label: 'One location or order', description: 'A single site, team, or order.' },
  { id: 'multi-site', label: 'Multiple sites or a large quantity', description: 'A rollout or bulk requirement.' },
  { id: 'event-tender', label: 'An event or tender', description: 'There may be a fixed date or formal requirements.' },
  { id: 'undecided', label: 'I’m still working it out', description: 'Help me decide what details matter.' },
];
