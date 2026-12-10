'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import type { BrandConfig } from '@/config/brands';
import type { PortfolioItem } from '@/config/brands';
import { Reveal } from './Reveal';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { ProjectPhoto } from './ProjectPhoto';
import { CrossSellBanner } from './CrossSellBanner';
import { FastQuoteWidget } from './FastQuoteWidget';
import { SIGNAGE_CATALOG_ITEMS, SIGNAGE_CATALOG_CATEGORIES } from '@/config/signage-catalog';
import { BRANDING_CATALOG_ITEMS, BRANDING_CATALOG_CATEGORIES } from '@/config/branding-catalog';
import { AWARDS_CATALOG_ITEMS, AWARDS_CATALOG_CATEGORIES } from '@/config/awards-catalog';
import type { CatalogItemDB } from '@/lib/supabase';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '@/lib/whatsapp';
import { BrandingCartDrawer, type BrandingCartItem } from './BrandingCart';

export type PortfolioGalleryItem = PortfolioItem & {
  sector?: string;
  clientIndustry?: string;
  specs?: { label: string; value: string }[];
  outcome?: string;
  division?: 'branding' | 'signage' | 'awards';
};

const BRANDING_CART_STORAGE_KEY = 'touchline-branding-cart';
const BRANDING_QUOTE_CART_KEY = 'touchline-branding-quote-cart';

function isBrandingCartItem(value: unknown): value is BrandingCartItem {
  if (!value || typeof value !== 'object') return false;
  return (
    'id' in value
    && typeof value.id === 'string'
    && 'sku' in value
    && typeof value.sku === 'string'
    && 'title' in value
    && typeof value.title === 'string'
    && 'image' in value
    && typeof value.image === 'string'
    && 'priceKes' in value
    && typeof value.priceKes === 'number'
    && Number.isFinite(value.priceKes)
    && value.priceKes > 0
    && 'quantity' in value
    && typeof value.quantity === 'number'
    && Number.isInteger(value.quantity)
    && value.quantity > 0
  );
}

function getCatalogComparisonKey(item: { id: string; sku: string; division: string }) {
  return `${item.division}:${item.sku || item.id}`;
}

const EXTENDED_PORTFOLIO: PortfolioGalleryItem[] = [
  // ── BRANDING CASE STUDIES ──
  {
    title: 'County Government Executive & Field Uniform Rollout',
    category: 'Tender Fulfilment',
    sector: 'Government & Tenders',
    clientIndustry: 'Public Sector',
    division: 'branding',
    blurb:
      '4,000 branded apparel pieces across 6 county departments, manufactured and delivered against a strict 14-day statutory tender deadline.',
    volume: '4,000 Units',
    deadline: '14 Working Days',
    materials: '240 GSM Poly-Cotton Pique, Sanforized Twill, Enamel Pins',
    image_url: '/images/branding/apparel-staff-uniform.webp',
    outcome: '100% on-time delivery across 8 county sub-stations with zero sizing discrepancies.',
    specs: [
      { label: 'Yarn Weight', value: '240 GSM Heavy Pique & 280 GSM Cotton Drill' },
      { label: 'Branding Method', value: 'Tajima 8-Head High-Density Left Chest Embroidery' },
      { label: 'Quality Certification', value: 'Pre-production strike-off approved in 24 hours' },
      { label: 'Packaging', value: 'Individual polybagging with barcode department labels' },
    ],
  },
  {
    title: 'Commercial Banking Frontline Staff Uniforms',
    category: 'Corporate Apparel',
    sector: 'Banking & Finance',
    clientIndustry: 'Financial Services',
    division: 'branding',
    blurb:
      'Executive branded polos and micro-stitch cardigans for a multi-site branch network, with garment and care specifications confirmed for the order.',
    volume: '1,200 Units',
    deadline: '7 Working Days',
    materials: '65/35 Combed Cotton Pique with anti-pilling wash',
    image_url: '/images/branding/apparel-executive-polo.webp',
    outcome: 'Zero collar curling after 12 months of daily office wear.',
    specs: [
      { label: 'Fabric Composition', value: '65% Combed Ring-Spun Cotton / 35% Poly' },
      { label: 'Stitch Count', value: '6,200 Stitches per crest (Madeira Polyneon)' },
      { label: 'Collar Tech', value: 'Double-knit ribbed collar with spandex elasticity' },
      { label: 'Reorder Model', value: 'Automated quarterly replenishment via TouchDesk' },
    ],
  },
  {
    title: 'East African Health Summit Canvas Delegate Totes',
    category: 'Delegate Bags & Totes',
    sector: 'NGOs & Summits',
    clientIndustry: 'International Development',
    division: 'branding',
    blurb:
      'Heavy-duty unbleached canvas delegate conference tote bags with reinforced boxed corners and water-based eco-pigment screen print.',
    volume: '850 Sets',
    deadline: '8 Working Days',
    materials: '320 GSM Unbleached Natural Canvas, Heavy Webbing Handles',
    image_url: '/images/branding/merch-tote-bag.webp',
    outcome: 'Delivered directly to the UN complex in Gigiri 48 hours ahead of delegate registration.',
    specs: [
      { label: 'Fabric Weight', value: '320 GSM Natural Unbleached Cotton Canvas' },
      { label: 'Handle Construction', value: 'Cross-stitched reinforced cotton webbing' },
      { label: 'Print Chemistry', value: 'Zero-PVC water-based eco-pigment screen print' },
      { label: 'Load Rating', value: 'Tested up to 15kg load capacity without seam deformation' },
    ],
  },
  {
    title: 'Corporate Sustainability Double-Wall Thermal Flasks',
    category: 'Drinkware & Hydration',
    sector: 'Banking & Finance',
    clientIndustry: 'Corporate Enterprise',
    division: 'branding',
    blurb:
      '500ml double-wall vacuum-insulated stainless steel thermal flasks with precision fiber-laser annealing for zero-fade metallic cresting.',
    volume: '600 Units',
    deadline: '5 Working Days',
    materials: 'Food-Grade SS304 Inner, Copper Vacuum Layer, Powder Coat',
    image_url: '/images/branding/drinkware-thermal-flask.webp',
    outcome: 'Maintains beverages cold for 24 hours and hot for 12 hours with zero condensation.',
    specs: [
      { label: 'Insulation Tech', value: 'Double-wall copper vacuum barrier (TempLock)' },
      { label: 'Laser Finish', value: 'Fiber laser deep annealing with mirror chrome finish' },
      { label: 'Lid Mechanism', value: 'BPA-free leakproof silicone gasket with carry loop' },
      { label: 'Packaging', value: 'Custom branded matte black presentation cylinder' },
    ],
  },
  {
    title: 'Matte Sports & Corporate Gym Hydration Bottles',
    category: 'Drinkware & Hydration',
    sector: 'Telecommunications',
    clientIndustry: 'Consumer Brand',
    division: 'branding',
    blurb:
      'Ergonomic matte powder-coated aluminum and stainless hydration bottles branded with high-durability UV rotary wrap printing.',
    volume: '1,500 Units',
    deadline: '6 Working Days',
    materials: 'Single-Wall SS304 with Tactile Matte Finish',
    image_url: '/images/branding/drinkware-matte-bottle.webp',
    outcome: '100% scratch-resistant coating surviving high-impact outdoor usage.',
    specs: [
      { label: 'Print Technology', value: '360° Rotary UV direct-to-surface full wrap' },
      { label: 'Capacity', value: '750ml single-wall ultra-lightweight sports form' },
      { label: 'Coating', value: 'Anti-slip electrostatic powder-bake finish' },
      { label: 'Certification', value: 'LFGB & FDA food-contact safety compliant' },
    ],
  },
  {
    title: 'Boardroom VIP Executive Gift Presentation Sets',
    category: 'VIP Executive Sets',
    sector: 'Banking & Finance',
    clientIndustry: 'Financial Architecture',
    division: 'branding',
    blurb:
      'Luxury boxed corporate gifting suites comprising thermal flasks, executive metal pens, and blind-debossed executive journals in tailored foam inlays.',
    volume: '300 Box Sets',
    deadline: '7 Working Days',
    materials: 'SS304 Stainless, Thermal PU Leatherette, Hardbox Rigid Board',
    image_url: '/images/branding/gift-executive-vip-set.webp',
    outcome: 'Presented to C-level summit delegates and board members with exceptional tactile reception.',
    specs: [
      { label: 'Box Construction', value: '1200 GSM rigid hardbox with magnetic snap closure' },
      { label: 'Inlay Material', value: 'High-density EVA foam custom CNC cavity cutout' },
      { label: 'Finishing', value: 'Gold metallic foil stamping on presentation sleeve' },
      { label: 'Turnaround', value: 'Rapid assembly and delivery within 5 working days' },
    ],
  },
  {
    title: 'Executive Suite Luxury Leather Desk Organizers',
    category: 'Desk Accessories',
    sector: 'Corporate Architecture',
    clientIndustry: 'Real Estate & Legal',
    division: 'branding',
    blurb:
      'Hand-stitched faux leather desk organizers, stationery trays, and mousepads with blind-debossed corporate cresting for partner offices.',
    volume: '200 Suites',
    deadline: '8 Working Days',
    materials: 'Premium Vegan PU Leatherette, Heavy Cardboard Core',
    image_url: '/images/branding/gift-luxury-leather-desk.webp',
    outcome: 'Unified 12 legal partner offices across Nairobi with uniform luxury desk appointments.',
    specs: [
      { label: 'Stitching', value: 'Perimeter saddle-stitch in matching tonal bonded nylon' },
      { label: 'Debossing Tech', value: 'Heat-press brass die deboss with 1.5mm depression' },
      { label: 'Backing', value: 'Non-slip faux suede microfiber protective base' },
      { label: 'Care Standard', value: 'Water and stain-resistant wipe-clean surface' },
    ],
  },
  {
    title: 'Leadership Summit Debossed Leather Journals & Notebooks',
    category: 'Stationery & Writing',
    sector: 'NGOs & Summits',
    clientIndustry: 'Regional Leadership',
    division: 'branding',
    blurb:
      'Hardcover A5 executive notebooks featuring ribbon bookmarks, elastic band closures, expandable document pockets, and blind-debossed logos.',
    volume: '1,000 Units',
    deadline: '5 Working Days',
    materials: 'Thermal PU Cover, 100 GSM Acid-Free Cream Paper',
    image_url: '/images/branding/stationery-executive-journal.webp',
    outcome: 'Zero ink bleed-through verified with fountain pens and ballpoints alike.',
    specs: [
      { label: 'Paper Stock', value: '100 GSM acid-free cream woodfree paper' },
      { label: 'Page Count', value: '192 Ruled pages with custom watermark header' },
      { label: 'Binding', value: 'Smyth-sewn lay-flat binding for 180° flat writing' },
      { label: 'Accent Details', value: 'Color-matched elastic closure & satin bookmark' },
    ],
  },
  {
    title: 'Precision Fiber-Laser Annealed Metal Executive Pens',
    category: 'Stationery & Writing',
    sector: 'Corporate Architecture',
    clientIndustry: 'Consulting & Legal',
    division: 'branding',
    blurb:
      'Heavyweight brass-core executive rollerball pens with chrome accents and crisp fiber-laser engraving that never wears off.',
    volume: '2,500 Units',
    deadline: '4 Working Days',
    materials: 'Brass Core, Matte Black Lacquer Barrel, Tungsten Ball Refill',
    image_url: '/images/branding/stationery-metal-pen.webp',
    outcome: 'High perceived value item with smooth German-ink cartridge flow.',
    specs: [
      { label: 'Engraving Depth', value: '0.05mm deep optical fiber laser annealing' },
      { label: 'Refill Standard', value: 'German Schneider 0.7mm rollerball cartridge' },
      { label: 'Weight Balance', value: '38g balanced center-of-gravity design' },
      { label: 'Packaging', value: 'Individual velvet sleeve with certificate' },
    ],
  },
  {
    title: 'Pan-African Enterprise New Hire Onboarding Kits',
    category: 'Corporate Onboarding',
    sector: 'Corporate Architecture',
    clientIndustry: 'Technology Enterprise',
    division: 'branding',
    blurb:
      'Curated staff onboarding packages containing company t-shirts, branded water flasks, executive notebooks, and custom enamel pin badges.',
    volume: '450 Kits',
    deadline: '7 Working Days',
    materials: 'Hardbox Rigid Board, 100% Combed Cotton, SS304 Drinkware',
    image_url: '/images/branding/gift-corporate-onboarding.webp',
    outcome: 'Standardized employee first-day experience across 4 regional hub offices.',
    specs: [
      { label: 'Kit Contents', value: 'Tee + Thermal Flask + Notebook + Metal Pen + Badge' },
      { label: 'Customization', value: 'Personalized employee welcome cards with variable data' },
      { label: 'Storage & Drop', value: 'Warehoused at Touchline for on-demand new-hire dispatch' },
      { label: 'Documentation', value: 'Itemized project quotation for procurement review' },
    ],
  },
  {
    title: 'Tech Enterprise Wireless Charger & Hydration Sets',
    category: 'Tech & Hydration',
    sector: 'Telecommunications',
    clientIndustry: 'Fintech & Cloud',
    division: 'branding',
    blurb:
      'Contemporary tech gifting bundles featuring wireless charging pads, braided cables, and stainless insulated tumblers.',
    volume: '500 Sets',
    deadline: '6 Working Days',
    materials: 'Anodized Aluminum, Tempered Glass, Food-Grade SS304',
    image_url: '/images/branding/gift-tech-hydration-set.webp',
    outcome: 'High daily utility ensuring persistent desk and mobile brand impressions.',
    specs: [
      { label: 'Tech Rating', value: '15W Fast Qi wireless charging with overheat protection' },
      { label: 'Branding Method', value: 'Edge-to-edge backlit LED logo illumination' },
      { label: 'Tumbler Spec', value: '450ml splash-proof slide lid with double-wall core' },
      { label: 'Safety Pack', value: 'CE, RoHS and KEBS approved electronic components' },
    ],
  },
  {
    title: 'Multi-County Telco Retail Promotional Campaign Merch',
    category: 'Mass Merchandise',
    sector: 'Telecommunications',
    clientIndustry: 'Consumer Tech',
    division: 'branding',
    blurb:
      'High-speed automated screen printing of 12,000 crewneck promotional t-shirts across 24 regional distribution hubs in Kenya.',
    volume: '12,000 Units',
    deadline: '10 Working Days',
    materials: '180 GSM Ring-Spun Cotton, Eco-Plastisol Inks',
    image_url: '/images/branding/apparel-heavyweight-tee.webp',
    outcome: 'Synchronized delivery to Nairobi, Mombasa, Kisumu, Nakuru, and Eldoret on launch day.',
    specs: [
      { label: 'Printing Tech', value: 'Automated 6-color oval carousel screen print' },
      { label: 'Curing Standard', value: 'Infrared forced-air tunnel curing at 165°C' },
      { label: 'Logistics Protocol', value: 'Sealed carton lots of 50 units with tamper-proof strapping' },
      { label: 'Dispatch Tracking', value: 'Waybill updates piped directly into TouchDesk' },
    ],
  },

  // ── SIGNAGE CASE STUDIES ──
  {
    title: 'Commercial Bank Headquarters 3D Sky Sign',
    category: 'Illuminated 3D Signs',
    sector: 'Banking & Finance',
    clientIndustry: 'Financial Architecture',
    division: 'signage',
    blurb:
      '1.4-meter high face-lit and halo-lit 3D channel letters installed on a 14-story commercial tower in Upper Hill, visible from over 1.2 kilometers away.',
    volume: '1 Tower Installation',
    deadline: '12 Working Days',
    materials: '3mm Cast Diffusing Acrylic, 1.2mm SS304 returns, LED modules specified per project',
    image_url: '/images/signage/3d-channel-letters.webp',
    outcome: 'Structural requirements and component warranty terms are scoped to the site and confirmed in the project quotation.',
    specs: [
      { label: 'Illumination', value: 'Samsung SMD 2835 (6500K Daylight, 160° beam lens)' },
      { label: 'Power Modules', value: 'Driver model and ingress rating specified per project' },
      { label: 'Mounting Rig', value: 'Hot-dip galvanized structural sub-frame with chemical anchor bolts' },
      { label: 'Permit Pack', value: 'Structural CAD drawings approved by Nairobi City County' },
    ],
  },
  {
    title: 'Metropolitan Commercial Facade & Architectural Storefront',
    category: 'Storefront Facades',
    sector: 'Energy & Infrastructure',
    clientIndustry: 'Retail Architecture',
    division: 'signage',
    blurb:
      'Comprehensive storefront architectural facade featuring 3D dimensional lettering, composite cladding, and energy-efficient LED perimeter wash.',
    volume: '1 Flagship Facade',
    deadline: '10 Working Days',
    materials: '4mm PVDF Aluminum Composite Panel, 3D Acrylic Letters',
    image_url: '/images/signage/3d-acrylic-facade.webp',
    outcome: 'High daytime visual contrast and radiant nighttime illumination.',
    specs: [
      { label: 'Facade Cladding', value: 'Fire-retardant 4mm ACP with PVDF weather seal' },
      { label: 'Letter Depth', value: '80mm fabricated acrylic returns with mirror finish' },
      { label: 'Waterproofing', value: 'Internal silicone gasket channels with drainage weep holes' },
      { label: 'Installation', value: 'Concealed fastener grid with zero exterior bolt heads' },
    ],
  },
  {
    title: 'Tech Hub Standalone Perspex Dimensional Reception Sign',
    category: 'Architectural Letters',
    sector: 'Corporate Architecture',
    clientIndustry: 'Technology Campus',
    division: 'signage',
    blurb:
      'Precision laser-cut 12mm clear cast perspex with flame-polished edges and brushed metal face accents for an executive tech reception atrium.',
    volume: '1 Atrium Feature',
    deadline: '4 Working Days',
    materials: '12mm Cast Perspex Acrylic, Brushed Aluminum Laminate',
    image_url: '/images/signage/3d-standalone-perspex.webp',
    outcome: 'Architectural elegance with pristine edge refraction and zero machining burrs.',
    specs: [
      { label: 'Edge Treatment', value: 'Hydrogen-oxygen flame polished crystal-clear edges' },
      { label: 'Mounting Standoffs', value: 'Machined satin stainless steel threaded barrel standoffs' },
      { label: 'Alignment Spec', value: '1:1 CNC-drilled template with ±0.5mm precision' },
      { label: 'Maintenance', value: 'Anti-static micro-fiber acrylic protective coating' },
    ],
  },
  {
    title: 'Financial Services Headquarters Architectural Fabric Lightbox',
    category: 'Lightboxes & Fascias',
    sector: 'Banking & Finance',
    clientIndustry: 'Corporate Interiors',
    division: 'signage',
    blurb:
      'Ultra-slim silicone-edge graphics (SEG) tension fabric lightbox with perimeter edge-lit LED optics for high-resolution corporate branding.',
    volume: '3 Large Format Lightboxes',
    deadline: '6 Working Days',
    materials: 'Anodized AL Profile, Dye-Sublimated Backlit Fabric, High-CRI LEDs',
    image_url: '/images/signage/architectural-fabric-lightbox.webp',
    outcome: 'Edge-to-edge frameless aesthetic with zero hotspots or luminance fading.',
    specs: [
      { label: 'Profile Depth', value: '80mm ultra-slim double-sided extruded aluminum' },
      { label: 'Fabric Printing', value: 'High-density dye-sublimation with silicone welt edge' },
      { label: 'Color Rendering', value: 'CRI 90+ high-fidelity LED array for accurate brand tones' },
      { label: 'Graphics Swap', value: 'Tool-free front fabric change completed in under 5 minutes' },
    ],
  },
  {
    title: 'Retail Chain Slim Aluminum Storefront Lightbox Fascias',
    category: 'Lightboxes & Fascias',
    sector: 'Manufacturing & Logistics',
    clientIndustry: 'Commercial Retail',
    division: 'signage',
    blurb:
      'Modular slimline aluminum sign cabinets with cast acrylic faces and uniform backlighting for high-traffic retail shopping malls.',
    volume: '6 Branch Fascias',
    deadline: '11 Working Days',
    materials: 'Heavy-Gauge Aluminum Extrusions, Cast Opal Acrylic, Samsung SMD',
    image_url: '/images/signage/slim-aluminum-lightbox.webp',
    outcome: 'Consistent brand presence across Nairobi, Mombasa, and Kisumu branches.',
    specs: [
      { label: 'Extrusion Spec', value: 'Powder-coated architectural 6063-T5 aluminum' },
      { label: 'Face Sheet', value: '3mm UV-stabilized cast opal acrylic (no yellowing)' },
      { label: 'Thermal Safety', value: 'Passive rear aluminum heat-dissipating chassis' },
      { label: 'Site Requirements', value: 'Fire and electrical requirements confirmed with site management' },
    ],
  },
  {
    title: 'Highway Fuel Station LED Monolith Pylon Sign',
    category: 'Pylon & Highway Signs',
    sector: 'Energy & Infrastructure',
    clientIndustry: 'Petroleum Retail',
    division: 'signage',
    blurb:
      '8.5-meter freestanding structural steel pylon monument with remote-controlled digital LED price changers and heavy ACP canopy perimeter lightboxes.',
    volume: '1 Complete Station',
    deadline: '18 Working Days',
    materials: 'Galvanized Structural Steel, 4mm ACP, Polycarbonate Faces',
    image_url: '/images/signage/highway-monolith-pylon.webp',
    outcome: 'Roadside clearances and permit requirements are assessed for the project location.',
    specs: [
      { label: 'Steel Substructure', value: 'Hot-dip galvanized I-beam chassis with reinforced cage' },
      { label: 'Concrete Footing', value: 'Engineered foundation slab rated for high gust shear loads' },
      { label: 'Price Displays', value: 'Ultra-bright amber 7-segment digital LED price modules' },
      { label: 'Cladding Material', value: 'PVDF coated fire-retardant Aluminum Composite Panels' },
    ],
  },
  {
    title: 'Commercial Business Tower Landmark Entry Pylon',
    category: 'Pylon & Highway Signs',
    sector: 'Corporate Architecture',
    clientIndustry: 'Real Estate Architecture',
    division: 'signage',
    blurb:
      '6-meter architectural entry pylon monument featuring multi-tenant illuminated tenant panels, brushed brass accents, and concrete plinth integration.',
    volume: '1 Monument Landmark',
    deadline: '14 Working Days',
    materials: 'Structural Steel, Anodized AL, Acrylic Panels, Samsung LEDs',
    image_url: '/images/signage/commercial-tower-pylon.webp',
    outcome: 'High architectural prestige commanding the commercial park boulevard.',
    specs: [
      { label: 'Substructure', value: 'Structural steel RHS framework with anti-corrosion primer' },
      { label: 'Tenant Slots', value: 'Modular illuminated tenant inserts with easy re-lettering' },
      { label: 'Night Optics', value: 'Warm 4000K LED uplighting illuminating base landscape' },
      { label: 'Permits', value: 'County Physical Planning and Structural Engineer stamped' },
    ],
  },
  {
    title: 'Multi-Floor Hospital & Campus Wayfinding Directory Totems',
    category: 'Wayfinding & Directory',
    sector: 'Corporate Architecture',
    clientIndustry: 'Healthcare & Higher Ed',
    division: 'signage',
    blurb:
      'Integrated indoor wayfinding totem network featuring magnetic changeable tenant slats, tactile ADA symbols, and high-contrast color routing.',
    volume: '14 Totem Displays',
    deadline: '8 Working Days',
    materials: 'Aluminum Extrusions, Low-Iron Glass, Magnetic Composite Slats',
    image_url: '/images/signage/wayfinding-totem.webp',
    outcome: 'Wayfinding layout is planned around the facility and reviewed against site requirements.',
    specs: [
      { label: 'Directory Tech', value: 'Magnetic modular interchangeable directory slats' },
      { label: 'Accessibility', value: 'Braille grade 2 and tactile raised directional arrows' },
      { label: 'Base Assembly', value: 'Internal heavy counterweight plate with floor anchors' },
      { label: 'Surface Finish', value: 'Anti-fingerprint matte polyurethane clearcoat' },
    ],
  },
  {
    title: 'Regional Industrial Park Modular Directional Posts',
    category: 'Wayfinding & Directory',
    sector: 'Manufacturing & Logistics',
    clientIndustry: 'Logistics Park',
    division: 'signage',
    blurb:
      'Heavy-duty exterior directional finger posts engineered to guide heavy distribution trucks and visitors across an 80-acre logistics park.',
    volume: '18 Directional Posts',
    deadline: '9 Working Days',
    materials: 'Extruded Aluminum Post, Reflective Engineering Grade Sheeting',
    image_url: '/images/signage/directional-post.webp',
    outcome: 'Zero vehicle bottlenecks reported across warehouse loading docks.',
    specs: [
      { label: 'Post Chassis', value: '114mm circular aluminum extrusion with fluted locking channels' },
      { label: 'Blade Signs', value: 'Interchangeable directional chevrons with double-sided print' },
      { label: 'Reflectivity', value: 'Class RA1 retroreflective film visible under truck headlights' },
      { label: 'Foundation', value: 'Sub-surface concrete anchor sleeve for quick post replacement' },
    ],
  },
  {
    title: 'Hospitality & Boutique Architectural Custom Flex Neon',
    category: 'Architectural Neon',
    sector: 'Corporate Architecture',
    clientIndustry: 'Hospitality & Dining',
    division: 'signage',
    blurb:
      'Custom crafted silicone flex LED neon signs with transparent acrylic backing and dimmable power drivers for high-end hospitality venues.',
    volume: '4 Installations',
    deadline: '5 Working Days',
    materials: 'Silicone LED flex specified per project, 8mm Cast Acrylic Backer',
    image_url: '/images/signage/custom-flex-neon.webp',
    outcome: 'Vibrant photo-worthy ambiance generating high organic social media engagement.',
    specs: [
      { label: 'Neon Chemistry', value: 'Silicone extrusion; material specification confirmed per product' },
      { label: 'Voltage', value: 'Safe 12V low-voltage operation with Mean Well transformer' },
      { label: 'Controls', value: 'RF wireless remote dimmer with multi-level luminance' },
      { label: 'Service Life', value: 'Manufacturer rating varies by selected component' },
    ],
  },

  // ── TOUCHLINE AWARDS CASE STUDIES ──
  {
    title: 'National Banking Leadership & Excellence Crystal Pillar Awards',
    category: 'Optical Crystal',
    sector: 'Recognition & Honors',
    clientIndustry: 'Financial Banking',
    division: 'awards',
    blurb:
      'Flawless optical crystal pillars with deep 3D subsurface laser engraving and beveled geometric prisms for annual corporate excellence.',
    volume: '85 Trophies',
    deadline: '5 Working Days',
    materials: 'K9 Optical Grade Lead-Free Crystal, Midnight Velvet Box',
    image_url: '/images/awards/prismara-crystal-pillar.webp',
    outcome: '100% distortion-free clarity inspected under polarized light before dispatch.',
    specs: [
      { label: 'Crystal Grade', value: 'K9 Optical Precision Crystal (zero bubbles or inclusions)' },
      { label: 'Engraving', value: 'Subsurface 3D volumetric laser micro-fracture etching' },
      { label: 'Weight', value: '2.4kg solid crystal pillar with weighted bevel base' },
      { label: 'Packaging', value: 'Satin-lined hardbox presentation case with magnetic latch' },
    ],
  },
  {
    title: 'Annual Energy Sector Lifetime Achievement Flame Trophies',
    category: 'Prestige Trophies',
    sector: 'Recognition & Honors',
    clientIndustry: 'Energy & Petroleum',
    division: 'awards',
    blurb:
      'Artistic optical crystal flame trophies mounted on solid black crystal bases with polished facets capturing boardroom light.',
    volume: '40 Trophies',
    deadline: '6 Working Days',
    materials: 'Hand-Cut Optical Crystal, Mirror Polished Black Crystal Base',
    image_url: '/images/awards/prestige-flame-trophy.webp',
    outcome: 'Presented at the East Africa Energy Gala to distinguished industry leaders.',
    specs: [
      { label: 'Sculpting', value: 'Hand-ground flame contour with diamond lapidary wheels' },
      { label: 'Base Marking', value: 'High-contrast sandblast deep etching with gold colorfill' },
      { label: 'Stock Guarantee', value: 'Stocked blanks engraved and delivered within 48 hours' },
      { label: 'Certificate', value: 'Includes serialized certificate of authenticity' },
    ],
  },
  {
    title: 'Pan-African Sustainability & Environmental Impact Globe Awards',
    category: 'Global Achievement',
    sector: 'Recognition & Honors',
    clientIndustry: 'International NGO & ESG',
    division: 'awards',
    blurb:
      'Spun optical crystal globes with frosted continents mounted on tiered crystal pedestals for pan-African environmental sustainability summits.',
    volume: '50 Awards',
    deadline: '7 Working Days',
    materials: 'Hand-Etched K9 Crystal Globe, Polished Base',
    image_url: '/images/awards/globe-achievement-award.webp',
    outcome: 'Recognized by international environmental delegates as a masterwork of recognition art.',
    specs: [
      { label: 'Globe Detailing', value: '3D Laser-frosted topographical continental outlines' },
      { label: 'Inscriptions', value: 'Direct laser surface anneal with recipient personalized names' },
      { label: 'Inspection', value: 'Microscope QA verified with zero edge chips' },
      { label: 'Transit Safety', value: 'Custom high-density foam travel protective pack' },
    ],
  },
  {
    title: 'Judicial & Long Service Honor Teak Wood & Tempered Glass Plaques',
    category: 'Service Plaques',
    sector: 'Recognition & Honors',
    clientIndustry: 'Judiciary & Public Service',
    division: 'awards',
    blurb:
      'Sustainably harvested African Teak timber backboards with floating beveled tempered glass panels and brass decorative standoff screws.',
    volume: '120 Plaques',
    deadline: '6 Working Days',
    materials: 'African Teak Hardwood, 6mm Toughened Glass, Solid Brass Standoffs',
    image_url: '/images/awards/african-teak-glass-plaque.webp',
    outcome: 'Timeless judicial heirloom quality cherished by retiring civil servants.',
    specs: [
      { label: 'Timber Source', value: 'Kiln-dried sustainable African Teak with Danish oil finish' },
      { label: 'Glass Rating', value: '6mm Toughened safety glass with pencil-polished edges' },
      { label: 'Laser Detail', value: 'Reverse glass frost etching with metallic gold backfill' },
      { label: 'Mounting Style', value: 'Keyhole routed rear slot for flush wall mounting' },
    ],
  },
  {
    title: 'Manufacturing Executive Peak Leadership Crystal Tower',
    category: 'Crystal Towers',
    sector: 'Recognition & Honors',
    clientIndustry: 'Manufacturing Excellence',
    division: 'awards',
    blurb:
      'Monumental crystal obelisk towers with multi-faceted diamond cut crown symbolizing pinnacle manufacturing and supply chain milestones.',
    volume: '30 Trophies',
    deadline: '4 Working Days',
    materials: 'Extra-Clear K9 Crystal, Precision Beveled Edges',
    image_url: '/images/awards/ascendant-crystal-tower.webp',
    outcome: 'Executive recognition centerpiece commanding corporate trophy cabinets.',
    specs: [
      { label: 'Tower Height', value: '320mm monumental stature with diamond pinnacle apex' },
      { label: 'Engraving Field', value: 'Vertical high-resolution 1200 DPI laser mark' },
      { label: 'Optical Purity', value: 'Class A low-iron optical transmittance' },
      { label: 'Presentation', value: 'Velvet-lined gift casket with foil stamped logo' },
    ],
  },
];
const SECTOR_FILTERS = [
  'All Sectors',
  'Government & Tenders',
  'Banking & Finance',
  'NGOs & Summits',
  'Manufacturing & Logistics',
  'Energy & Infrastructure',
  'Corporate Architecture',
  'Recognition & Honors',
];

const PORTFOLIO_CATALOGS = [
  {
    division: 'signage',
    label: 'Signage',
    href: '/catalog/signage/pdf',
    accentClass: 'bg-[#0070f3] text-white hover:bg-[#0070f3]/90',
  },
  {
    division: 'branding',
    label: 'Branding',
    href: '/catalog/branding/pdf',
    accentClass: 'bg-[#c8960c] text-[var(--accent-ink)] hover:bg-[#c8960c]/90',
  },
  {
    division: 'awards',
    label: 'Awards',
    href: '/catalog/awards/pdf',
    accentClass: 'bg-[#9B2345] text-white hover:bg-[#9B2345]/90',
  },
] as const;

export function PortfolioGallery({
  brand,
  limit,
  items,
  initialDivision,
}: {
  brand: BrandConfig;
  limit?: number;
  items?: PortfolioItem[];
  initialDivision?: 'all' | 'branding' | 'signage' | 'awards';
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const brandQuery = searchParams?.get('brand');

  const resolvedInitial =
    initialDivision ||
    (brandQuery === 'branding' || brandQuery === 'signage' || brandQuery === 'awards'
      ? brandQuery
      : brand.id === 'signage'
      ? 'signage'
      : 'branding');
  const isDivisionScoped = resolvedInitial !== 'all';

  const [selectedDivision, setSelectedDivision] = useState<'all' | 'branding' | 'signage' | 'awards'>(resolvedInitial);
  const [selectedSector, setSelectedSector] = useState<string>('All Sectors');
  const [viewMode, setViewMode] = useState<'case-studies' | 'catalog-archive'>(
    resolvedInitial === 'branding' ? 'catalog-archive' : 'case-studies'
  );
  const [catalogSubcategory, setCatalogSubcategory] = useState<string>('all');
  const [catalogSearch, setCatalogSearch] = useState<string>('');
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Sync state if URL query changes
  useEffect(() => {
    if (brandQuery === 'all') {
      setSelectedDivision('all');
      setSelectedSector('All Sectors');
      setCatalogSubcategory('all');
      return;
    }

    if (brandQuery === 'branding' || brandQuery === 'signage' || brandQuery === 'awards') {
      setSelectedDivision(brandQuery);
      setSelectedSector('All Sectors');
      setCatalogSubcategory('all');
    }
  }, [brandQuery]);

  useEffect(() => {
    if (isDivisionScoped && selectedDivision !== resolvedInitial) {
      setSelectedDivision(resolvedInitial);
      setCatalogSubcategory('all');
    }
  }, [isDivisionScoped, resolvedInitial, selectedDivision]);

  const [activeModalProject, setActiveModalProject] = useState<PortfolioGalleryItem | null>(null);
  const [activeCatalogModalItem, setActiveCatalogModalItem] = useState<{
    id: string;
    sku: string;
    title: string;
    category: string;
    badge: string;
    description?: string;
    image: string;
    specs: string[];
    turnaround: string;
    division: 'signage' | 'branding' | 'awards';
    priceKes?: number;
  } | null>(null);
  const [brandingCartItems, setBrandingCartItems] = useState<BrandingCartItem[]>([]);
  const [brandingCartReady, setBrandingCartReady] = useState(false);
  const [isBrandingCartOpen, setIsBrandingCartOpen] = useState(false);
  const [cartQuoteError, setCartQuoteError] = useState<string | null>(null);
  const [comparisonKeys, setComparisonKeys] = useState<string[]>([]);
  const [isComparisonOpen, setIsComparisonOpen] = useState(false);
  const comparisonPanelRef = useRef<HTMLElement | null>(null);

  // Live Supabase Database state
  const [dbItems, setDbItems] = useState<CatalogItemDB[] | null>(null);
  const previousModalFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!activeModalProject && !activeCatalogModalItem && !isMobileFiltersOpen) return;

    const previousOverflow = document.body.style.overflow;
    const dialog = document.querySelector<HTMLElement>(
      isMobileFiltersOpen ? '[data-filter-dialog]' : '[data-portfolio-dialog]'
    );
    previousModalFocus.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    document.body.style.overflow = 'hidden';
    dialog?.querySelector<HTMLElement>('[data-portfolio-modal-close], [data-filter-dialog-close]')?.focus();

    const handleModalKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveModalProject(null);
        setActiveCatalogModalItem(null);
        setIsMobileFiltersOpen(false);
        return;
      }

      if (event.key !== 'Tab' || !dialog) return;
      const focusable = [...dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )].filter((element) => element.getClientRects().length > 0);
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleModalKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleModalKeyDown);
      previousModalFocus.current?.focus();
      previousModalFocus.current = null;
    };
  }, [activeModalProject, activeCatalogModalItem, isMobileFiltersOpen]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BRANDING_CART_STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setBrandingCartItems(parsed.filter(isBrandingCartItem));
        }
      }
    } catch (error) {
      console.error('[branding-cart] unable to load saved cart:', error);
    } finally {
      setBrandingCartReady(true);
    }
  }, []);

  useEffect(() => {
    if (!brandingCartReady) return;
    try {
      if (brandingCartItems.length) {
        window.localStorage.setItem(BRANDING_CART_STORAGE_KEY, JSON.stringify(brandingCartItems));
      } else {
        window.localStorage.removeItem(BRANDING_CART_STORAGE_KEY);
      }
    } catch (error) {
      console.error('[branding-cart] unable to save cart:', error);
    }
  }, [brandingCartItems, brandingCartReady]);

  function addBrandingProductToCart(item: {
    id: string;
    sku: string;
    title: string;
    image: string;
    priceKes?: number;
  }) {
    if (typeof item.priceKes !== 'number' || item.priceKes <= 0) return;
    const priceKes = item.priceKes;
    setBrandingCartItems((current) => {
      const existing = current.find((cartItem) => cartItem.id === item.id);
      if (existing) {
        return current.map((cartItem) => (
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        ));
      }
      return [...current, { ...item, priceKes, quantity: 1 }];
    });
    setCartQuoteError(null);
    setIsBrandingCartOpen(true);
  }

  function changeBrandingCartQuantity(id: string, quantity: number) {
    if (quantity < 1) {
      setBrandingCartItems((current) => current.filter((item) => item.id !== id));
      return;
    }
    setBrandingCartItems((current) => current.map((item) => (
      item.id === id ? { ...item, quantity } : item
    )));
  }

  function requestBrandingCartQuote() {
    try {
      window.sessionStorage.setItem(BRANDING_QUOTE_CART_KEY, JSON.stringify(brandingCartItems));
      setCartQuoteError(null);
      router.push('/book?brand=branding&fromCart=1');
    } catch (error) {
      console.error('[branding-cart] unable to prepare quote request:', error);
      setCartQuoteError('Your browser could not prepare the cart details. Please try again or request a quote for each item.');
    }
  }

  useEffect(() => {
    let isMounted = true;
    async function loadDbCatalog() {
      try {
        const divisions = ['branding', 'signage', 'awards'];
        const results = await Promise.all(
          divisions.map((d) =>
            fetch(`/api/catalog?division=${d}`)
              .then((r) => (r.ok ? r.json() : null))
              .then((json) => json?.items || [])
              .catch(() => [])
          )
        );
        const combined = results.flat();
        if (isMounted && combined.length > 0) {
          setDbItems(combined);
        }
      } catch (err) {
        console.warn('Fallback to static catalog:', err);
      }
    }
    loadDbCatalog();
    return () => {
      isMounted = false;
    };
  }, []);

  // 1. Featured Case Studies Filter
  const allProjects = EXTENDED_PORTFOLIO;
  const filteredProjects = allProjects.filter((item) => {
    const matchesDivision =
      selectedDivision === 'all' || item.division === selectedDivision;
    const matchesSector =
      selectedSector === 'All Sectors' || item.sector === selectedSector;
    return matchesDivision && matchesSector;
  });
  const visibleCaseStudies = limit ? filteredProjects.slice(0, limit) : filteredProjects;

  // 2. Complete Catalog Archive (Unified 244 authentic items from live Supabase DB with static fallback)
  const unifiedCatalogItems = useMemo(() => {
    // If live DB items have loaded, use them directly
    if (dbItems && dbItems.length > 0) {
      return dbItems.map((item) => ({
        id: item.id,
        sku: item.sku || item.id,
        title: item.title,
        category: item.category,
        categorySlug: item.category_slug,
        badge: item.badge || item.category,
        description: item.description ?? undefined,
        image: item.image,
        specs: item.specs || [],
        turnaround: item.turnaround || '3 - 5 Days',
        division: item.division,
        priceKes: item.price_kes ?? undefined,
      }));
    }

    const list: Array<{
      id: string;
      sku: string;
      title: string;
      category: string;
      categorySlug: string;
      badge: string;
      description?: string;
      image: string;
      specs: string[];
      turnaround: string;
      division: 'signage' | 'branding' | 'awards';
      priceKes?: number;
    }> = [];

    SIGNAGE_CATALOG_ITEMS.forEach((it) => {
      list.push({
        id: it.id,
        sku: it.id,
        title: it.title,
        category: it.category,
        categorySlug: it.categorySlug,
        badge: it.badge,
        description: it.applications,
        image: it.image,
        specs: it.specs,
        turnaround: it.turnaround,
        division: 'signage',
      });
    });

    BRANDING_CATALOG_ITEMS.forEach((it) => {
      list.push({
        id: it.id,
        sku: it.sku,
        title: it.title,
        category: it.category,
        categorySlug: it.categorySlug,
        badge: it.category,
        description: it.description,
        image: it.image,
        specs: it.specs,
        turnaround: it.turnaround,
        division: 'branding',
        priceKes: it.priceKes,
      });
    });

    AWARDS_CATALOG_ITEMS.forEach((it) => {
      list.push({
        id: it.id,
        sku: it.sku,
        title: it.title,
        category: it.category,
        categorySlug: it.categorySlug,
        badge: it.badge,
        image: it.image,
        specs: it.specs,
        turnaround: it.turnaround,
        division: 'awards',
        priceKes: it.priceKes,
      });
    });

    return list;
  }, []);

  const comparisonItems = useMemo(
    () => comparisonKeys
      .map((key) => unifiedCatalogItems.find((item) => getCatalogComparisonKey(item) === key))
      .filter((item): item is (typeof unifiedCatalogItems)[number] => Boolean(item)),
    [comparisonKeys, unifiedCatalogItems],
  );
  const comparisonDivision = comparisonItems[0]?.division;
  const comparisonQuoteHref = useMemo(() => {
    if (comparisonItems.length === 0 || !comparisonDivision || comparisonDivision === 'awards') {
      return '/book';
    }

    const brief = [
      'Catalog comparison shortlist',
      ...comparisonItems.map((item, index) => (
        `${index + 1}. ${item.title} (SKU: ${item.sku}) — ${item.category}; ${
          item.priceKes ? `indicative KES ${item.priceKes.toLocaleString()}` : 'custom quotation'
        }; turnaround ${item.turnaround}`
      )),
      'Please confirm current availability, final specifications, and pricing.',
    ].join('\n');
    const params = new URLSearchParams({
      brand: comparisonDivision,
      service: 'Catalog comparison shortlist',
      brief,
    });

    return `/book?${params.toString()}`;
  }, [comparisonDivision, comparisonItems]);

  function toggleComparisonItem(item: (typeof unifiedCatalogItems)[number]) {
    const key = getCatalogComparisonKey(item);
    if (comparisonKeys.includes(key)) {
      const nextKeys = comparisonKeys.filter((selectedKey) => selectedKey !== key);
      setComparisonKeys(nextKeys);
      if (nextKeys.length === 0) setIsComparisonOpen(false);
      return;
    }

    setComparisonKeys((current) => {
      if (current.length >= 3 || (comparisonDivision && comparisonDivision !== item.division)) {
        return current;
      }
      return [...current, key];
    });
  }

  function openComparison() {
    setIsComparisonOpen(true);
  }

  useEffect(() => {
    if (!isComparisonOpen) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    comparisonPanelRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }, [isComparisonOpen]);

  // Filter Catalog Archive by Division, Subcategory, & Search
  const filteredCatalogItems = useMemo(() => {
    return unifiedCatalogItems.filter((item) => {
      const matchesDiv = selectedDivision === 'all' || item.division === selectedDivision;
      const matchesSub = catalogSubcategory === 'all' || item.categorySlug === catalogSubcategory;
      const q = catalogSearch.toLowerCase().trim();
      const matchesQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.specs.some((s) => s.toLowerCase().includes(q));

      return matchesDiv && matchesSub && matchesQ;
    });
  }, [unifiedCatalogItems, selectedDivision, catalogSubcategory, catalogSearch]);

  // Dynamic Subcategories for current division
  const currentSubcategories = useMemo(() => {
    if (selectedDivision === 'signage') return SIGNAGE_CATALOG_CATEGORIES;
    if (selectedDivision === 'branding') return BRANDING_CATALOG_CATEGORIES;
    if (selectedDivision === 'awards') return AWARDS_CATALOG_CATEGORIES;
    return [{ slug: 'all', label: 'All Subcategories' }];
  }, [selectedDivision]);

  const portfolioResultCount =
    viewMode === 'case-studies' ? visibleCaseStudies.length : filteredCatalogItems.length;
  const activeFilterCount = [
    !isDivisionScoped && selectedDivision !== resolvedInitial,
    viewMode === 'case-studies' && selectedSector !== 'All Sectors',
    viewMode === 'catalog-archive' && catalogSubcategory !== 'all',
    viewMode === 'catalog-archive' && catalogSearch.trim().length > 0,
  ].filter(Boolean).length;
  const catalogDivision = isDivisionScoped ? resolvedInitial : selectedDivision;
  const primaryCatalog = PORTFOLIO_CATALOGS.find((catalog) => catalog.division === catalogDivision);
  const otherCatalogs = PORTFOLIO_CATALOGS.filter(
    (catalog) => catalog.division !== catalogDivision
  );
  const portfolioTitleByDivision = {
    signage: 'Signage Projects & Installations',
    branding: 'Branding & Merchandise Portfolio',
    awards: 'Awards & Recognition Portfolio',
  };
  const portfolioTitle = primaryCatalog
    ? portfolioTitleByDivision[primaryCatalog.division]
    : 'Project Log & Works Showcase';

  const renderFilterOptions = () => (
    <div className="space-y-5">
      {!isDivisionScoped && (
        <div className="space-y-2">
          <h3 className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
            Division
          </h3>
          <div role="group" aria-label="Filter by division" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={selectedDivision === 'all'}
            onClick={() => {
              setSelectedDivision('all');
              setCatalogSubcategory('all');
            }}
            className={`min-h-10 rounded-lg border px-3.5 text-xs font-medium transition-all ${
              selectedDivision === 'all'
                ? 'border-[var(--text)] bg-[var(--text)] font-bold text-[var(--bg)]'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            All Divisions
          </button>
          <button
            type="button"
            aria-pressed={selectedDivision === 'branding'}
            onClick={() => {
              setSelectedDivision('branding');
              setCatalogSubcategory('all');
            }}
            className={`min-h-10 rounded-lg border px-3.5 text-xs font-medium transition-all ${
              selectedDivision === 'branding'
                ? 'border-[#c8960c] bg-[#c8960c] font-bold text-[var(--accent-ink)]'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            Branding &amp; Merchandise
          </button>
          <button
            type="button"
            aria-pressed={selectedDivision === 'signage'}
            onClick={() => {
              setSelectedDivision('signage');
              setCatalogSubcategory('all');
            }}
            className={`min-h-10 rounded-lg border px-3.5 text-xs font-medium transition-all ${
              selectedDivision === 'signage'
                ? 'border-[#0070f3] bg-[#0070f3] font-bold text-white'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            Signage &amp; Fabrication
          </button>
          <button
            type="button"
            aria-pressed={selectedDivision === 'awards'}
            onClick={() => {
              setSelectedDivision('awards');
              setCatalogSubcategory('all');
            }}
            className={`min-h-10 rounded-lg border px-3.5 text-xs font-medium transition-all ${
              selectedDivision === 'awards'
                ? 'border-[#9B2345] bg-[#9B2345] font-bold text-white'
                : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            Awards &amp; Recognition
          </button>
          </div>
        </div>
      )}

      {viewMode === 'case-studies' ? (
        <div className="space-y-2 border-t border-[var(--border)] pt-4">
          <h3 className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
            Industry sector
          </h3>
          <div
            role="group"
            aria-label="Filter case studies by industry sector"
            className="flex flex-wrap gap-2"
          >
            {SECTOR_FILTERS.map((sector) => (
              <button
                type="button"
                key={sector}
                aria-pressed={selectedSector === sector}
                onClick={() => setSelectedSector(sector)}
                className={`min-h-10 rounded-lg border px-3 text-xs font-mono transition-all ${
                  selectedSector === sector
                    ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {sector}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-2 border-t border-[var(--border)] pt-4">
          <h3 className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
            {primaryCatalog ? `${primaryCatalog.label} category` : 'Product category'}
          </h3>
          <div
            role="group"
            aria-label="Filter catalog by category"
            className="flex flex-wrap gap-2"
          >
            {currentSubcategories.map((category) => (
              <button
                type="button"
                key={category.slug}
                aria-pressed={catalogSubcategory === category.slug}
                onClick={() => setCatalogSubcategory(category.slug)}
                className={`min-h-10 rounded-lg border px-3 text-xs font-mono transition-all ${
                  catalogSubcategory === category.slug
                    ? 'border-[var(--accent)] bg-[var(--accent)] font-bold text-[var(--accent-ink)]'
                    : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <section className="section-py border-t border-[var(--border)] bg-[var(--bg)]">
      <div className="max-w-content mx-auto px-6">
        {/* Header & Metric Counter */}
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6 mb-8 pb-6 border-b border-[var(--border)]">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent)]/10 text-[var(--accent-text)] font-mono text-xs uppercase tracking-widest mb-3">
                {primaryCatalog ? `Verified ${primaryCatalog.label} Projects` : 'Verified Kenyan Deliveries & Works'}
              </div>
              <h2 className="font-display text-3xl md:text-5xl uppercase tracking-wider text-[var(--text)]">
                {portfolioTitle}
              </h2>
            </div>

            {!isDivisionScoped && (
              <div className="flex items-center gap-6 text-right">
                <div>
                  <span className="font-display text-2xl md:text-3xl font-bold text-[var(--accent-text)] block">
                    244+
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase">
                    Verified Works
                  </span>
                </div>
                <div className="w-px h-8 bg-[var(--border)]" />
                <div>
                  <span className="font-display text-2xl md:text-3xl font-bold text-[var(--text)] block">
                    14+
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase">
                    Counties Reached
                  </span>
                </div>
              </div>
            )}
          </div>
        </Reveal>

        {/* ── Division Catalogs ────────────────────────────────────────── */}
        {!limit && (
          <Reveal delay={40}>
            <div className="mb-6 flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="min-w-0">
                <p className="mb-1 text-[10px] font-mono uppercase tracking-widest text-[var(--text-muted)]">
                  PDF product catalogs
                </p>
                <h3 className="font-display text-lg font-bold text-[var(--text)]">
                  {primaryCatalog ? `${primaryCatalog.label} Catalog` : 'Division Catalogs'}
                </h3>
                <details className="mt-1 text-xs text-[var(--text-muted)]">
                  <summary className="min-h-8 w-fit cursor-pointer py-1 underline decoration-[var(--border)] underline-offset-4 hover:text-[var(--text)]">
                    Catalog details
                  </summary>
                  <p className="max-w-2xl pt-2">
                    Browse 244+ verified portfolio works with relevant product specifications,
                    materials, and installation details.
                  </p>
                </details>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {primaryCatalog ? (
                  <>
                    <Link
                      href={primaryCatalog.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-xs font-bold transition-colors ${primaryCatalog.accentClass}`}
                    >
                      Open {primaryCatalog.label} Catalog
                      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                        <path d="M7 13 14 6M7 6h7v7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </Link>
                    {!isDivisionScoped && (
                      <details className="relative">
                        <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg border border-[var(--border)] px-3 text-xs font-semibold text-[var(--text)] hover:bg-[var(--bg-soft)] [&::-webkit-details-marker]:hidden">
                          Other catalogs
                          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                            <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </summary>
                        <div className="absolute right-0 top-full z-20 mt-2 grid min-w-44 gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 shadow-lg">
                          {otherCatalogs.map((catalog) => (
                            <Link
                              key={catalog.division}
                              href={catalog.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-10 rounded-md px-3 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--bg-soft)]"
                            >
                              {catalog.label} Catalog
                            </Link>
                          ))}
                        </div>
                      </details>
                    )}
                  </>
                ) : (
                  PORTFOLIO_CATALOGS.map((catalog) => (
                    <Link
                      key={catalog.division}
                      href={catalog.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-xs font-bold transition-colors ${catalog.accentClass}`}
                    >
                      {catalog.label}
                      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                        <path d="M7 13 14 6M7 6h7v7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </Reveal>
        )}

        {/* ── View Switcher & Filter Bar ─────────────────────────────── */}
        {!limit && (
          <Reveal delay={80}>
            <div className="mb-8 space-y-4 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-soft)] p-4 sm:p-6">
              {/* Primary View Toggle: Case Studies vs. Full Works Archive */}
              <div className="flex flex-col gap-3 pb-4 border-b border-[var(--border)] sm:flex-row sm:items-center sm:justify-between">
                <div className="flex w-full min-w-0 flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center">
                  <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mr-1">
                    Display View:
                  </span>
                  <div role="group" aria-label="Portfolio display view" className="inline-flex w-full p-1 rounded-xl bg-[var(--bg)] border border-[var(--border)] sm:w-auto">
                    <button
                      type="button"
                      aria-pressed={viewMode === 'case-studies'}
                      onClick={() => setViewMode('case-studies')}
                      className={`min-h-11 min-w-0 flex-1 px-2 py-2 text-center leading-tight rounded-lg text-xs font-semibold transition-all sm:flex-initial sm:px-4 ${
                        viewMode === 'case-studies'
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-xs'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      Verified Case Studies ({visibleCaseStudies.length})
                    </button>
                    <button
                      type="button"
                      aria-pressed={viewMode === 'catalog-archive'}
                      onClick={() => setViewMode('catalog-archive')}
                      className={`min-h-11 min-w-0 flex-1 px-2 py-2 text-center leading-tight rounded-lg text-xs font-semibold transition-all sm:flex-initial sm:px-4 ${
                        viewMode === 'catalog-archive'
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)] shadow-xs'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      Product Catalog ({filteredCatalogItems.length})
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <p className="text-xs font-mono text-[var(--text-muted)]">
                    {viewMode === 'case-studies'
                      ? 'Detailed rollouts with delivery metrics'
                      : `Shop-ready products and custom work (${filteredCatalogItems.length})`}
                  </p>
                  {viewMode === 'catalog-archive' && (selectedDivision === 'branding' || brandingCartItems.length > 0) && (
                    <button
                      type="button"
                      onClick={() => setIsBrandingCartOpen(true)}
                      className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)]"
                      aria-label={`Open cart, ${brandingCartItems.reduce((sum, item) => sum + item.quantity, 0)} items`}
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                        <path d="M3 3h2l2.2 11.2a2 2 0 002 1.6h8.9a2 2 0 002-1.6L22 7H6" strokeLinecap="round" strokeLinejoin="round" />
                        <circle cx="10" cy="20" r="1" />
                        <circle cx="18" cy="20" r="1" />
                      </svg>
                      Cart
                      <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-[10px] text-[var(--accent-ink)]">
                        {brandingCartItems.reduce((sum, item) => sum + item.quantity, 0)}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-3 sm:hidden">
                {viewMode === 'catalog-archive' && (
                  <label className="block">
                    <span className="sr-only">Search catalog by SKU, material, or title</span>
                    <input
                      type="search"
                      value={catalogSearch}
                      onChange={(event) => setCatalogSearch(event.target.value)}
                      placeholder="Search SKU, material, title..."
                      className="min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-hidden focus:border-[var(--accent-focus)]"
                    />
                  </label>
                )}
                <div className="flex items-center justify-between gap-3">
                  <p role="status" aria-live="polite" className="text-xs text-[var(--text-muted)]">
                    {portfolioResultCount} {viewMode === 'case-studies' ? 'case studies' : 'products'}
                  </p>
                  <button
                    type="button"
                    aria-expanded={isMobileFiltersOpen}
                    aria-controls="portfolio-filter-drawer"
                    aria-label={`Open ${isDivisionScoped && primaryCatalog ? `${primaryCatalog.label} ` : ''}filters${activeFilterCount ? `, ${activeFilterCount} active` : ''}`}
                    onClick={() => setIsMobileFiltersOpen(true)}
                    className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)]"
                  >
                    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                      <path d="M3 5h14M5.5 10h9M8 15h4" strokeLinecap="round" />
                    </svg>
                    Filters
                    {activeFilterCount > 0 && (
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] text-[var(--accent-ink)]">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Division Selector */}
              <div className="hidden space-y-5 border-t border-[var(--border)] pt-4 sm:block">
              {!isDivisionScoped && (
                <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)]">
                    Division:
                  </span>
                  <div role="group" aria-label="Filter by division" className="flex flex-wrap gap-1.5">
                    <button
                      aria-pressed={selectedDivision === 'all'}
                      onClick={() => {
                        setSelectedDivision('all');
                        setCatalogSubcategory('all');
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        selectedDivision === 'all'
                          ? 'bg-[var(--text)] text-[var(--bg)] font-bold'
                          : 'bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)] border border-[var(--border)]'
                      }`}
                    >
                      All Divisions
                    </button>
                    <button
                      aria-pressed={selectedDivision === 'branding'}
                      onClick={() => {
                        setSelectedDivision('branding');
                        setCatalogSubcategory('all');
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        selectedDivision === 'branding'
                          ? 'bg-[#c8960c] text-[var(--accent-ink)] font-bold shadow-md shadow-[#c8960c]/20'
                          : 'bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)] border border-[var(--border)]'
                      }`}
                    >
                      Branding &amp; Merchandise
                    </button>
                    <button
                      aria-pressed={selectedDivision === 'signage'}
                      onClick={() => {
                        setSelectedDivision('signage');
                        setCatalogSubcategory('all');
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        selectedDivision === 'signage'
                          ? 'bg-[#0070f3] text-white font-bold shadow-md shadow-[#0070f3]/20'
                          : 'bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)] border border-[var(--border)]'
                      }`}
                    >
                      Signage &amp; Fabrication
                    </button>
                    <button
                      aria-pressed={selectedDivision === 'awards'}
                      onClick={() => {
                        setSelectedDivision('awards');
                        setCatalogSubcategory('all');
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        selectedDivision === 'awards'
                          ? 'bg-[#9B2345] text-white font-bold shadow-md shadow-[#9B2345]/20'
                          : 'bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)] border border-[var(--border)]'
                      }`}
                    >
                      Awards &amp; Recognition
                    </button>
                  </div>
                </div>
              </div>
              )}

              {/* Secondary Filter: Sector (for Case Studies) OR Subcategory & Search (for Catalog Archive) */}
              {viewMode === 'case-studies' ? (
                <div role="group" aria-label="Filter case studies by industry sector" className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-[var(--border)]">
                  <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mr-2">
                    Industry Sector:
                  </span>
                  {SECTOR_FILTERS.map((sec) => (
                    <button
                      key={sec}
                      aria-pressed={selectedSector === sec}
                      onClick={() => setSelectedSector(sec)}
                      className={`px-3 py-1 rounded text-[11px] font-mono transition-all ${
                        selectedSector === sec
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                          : 'bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)] border border-[var(--border)]'
                      }`}
                    >
                      {sec}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-3 pt-3 border-t border-[var(--border)]">
                  {/* Search input + Subcategory filter pills */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div role="group" aria-label="Filter catalog by category" className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mr-2">
                        Category:
                      </span>
                      {currentSubcategories.map((cat) => (
                        <button
                          key={cat.slug}
                          aria-pressed={catalogSubcategory === cat.slug}
                          onClick={() => setCatalogSubcategory(cat.slug)}
                          className={`px-3 py-1 rounded text-[11px] font-mono transition-all ${
                            catalogSubcategory === cat.slug
                              ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                              : 'bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)] border border-[var(--border)]'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    <div className="relative w-full shrink-0 sm:w-64">
                      <input
                        type="text"
                        value={catalogSearch}
                        onChange={(e) => setCatalogSearch(e.target.value)}
                        placeholder="Search SKU, material, title..."
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-1.5 pl-3 pr-10 text-xs font-mono text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-hidden focus:border-[var(--accent-focus)]"
                      />
                      {catalogSearch && (
                        <button
                          type="button"
                          onClick={() => setCatalogSearch('')}
                          aria-label="Clear catalog search"
                          className="absolute right-1 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-soft)] hover:text-[var(--text)]"
                        >
                          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                            <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
              </div>

              {isMobileFiltersOpen && createPortal(
                <div
                  className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 sm:hidden"
                  onMouseDown={(event) => {
                    if (event.target === event.currentTarget) setIsMobileFiltersOpen(false);
                  }}
                >
                  <div
                    id="portfolio-filter-drawer"
                    data-filter-dialog
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="portfolio-filter-title"
                    className="flex max-h-[85dvh] w-full flex-col rounded-t-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
                  >
                    <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
                      <div>
                        <h2 id="portfolio-filter-title" className="font-display text-lg font-bold text-[var(--text)]">
                          {isDivisionScoped && primaryCatalog ? `${primaryCatalog.label} filters` : 'Filters'}
                        </h2>
                        <p className="text-xs text-[var(--text-muted)]">
                          {portfolioResultCount} {viewMode === 'case-studies' ? 'case studies' : 'products'} found
                        </p>
                      </div>
                      <button
                        type="button"
                        data-filter-dialog-close
                        aria-label="Close filters"
                        onClick={() => setIsMobileFiltersOpen(false)}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full p-0 text-[var(--text-muted)] hover:bg-[var(--bg-soft)] hover:text-[var(--text)]"
                      >
                        <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                          <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
                        </svg>
                      </button>
                    </div>
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">
                      {renderFilterOptions()}
                    </div>
                    <div className="flex items-center gap-3 border-t border-[var(--border)] bg-[var(--surface)] px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                      <button
                        type="button"
                        disabled={activeFilterCount === 0}
                        onClick={() => {
                          setSelectedDivision(resolvedInitial);
                          setSelectedSector('All Sectors');
                          setCatalogSubcategory('all');
                          setCatalogSearch('');
                        }}
                        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--border)] px-4 text-sm font-semibold text-[var(--text)] transition-colors hover:bg-[var(--bg-soft)] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Clear all
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsMobileFiltersOpen(false)}
                        className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg bg-[var(--accent)] px-4 text-sm font-bold text-[var(--accent-ink)] transition-opacity hover:opacity-90"
                      >
                        Show {portfolioResultCount} results
                      </button>
                    </div>
                  </div>
                </div>,
                document.body
              )}
            </div>
          </Reveal>
        )}

        {/* ── 1. CASE STUDIES GRID VIEW ───────────────────────────────── */}
        {viewMode === 'case-studies' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {visibleCaseStudies.length === 0 ? (
              <div
                role="status"
                className="card-surface col-span-full rounded-2xl border border-[var(--border)] px-6 py-12 text-center"
              >
                <p className="mb-4 text-sm text-[var(--text-muted)]">
                  No case studies match these filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDivision(resolvedInitial);
                    setSelectedSector('All Sectors');
                  }}
                  className="btn-secondary inline-flex min-h-11 items-center justify-center"
                >
                  Reset filters
                </button>
              </div>
            ) : visibleCaseStudies.map((item, i) => {
              const isBranding = item.division === 'branding';
              const accentTone = isBranding ? '#c8960c' : item.division === 'awards' ? '#9B2345' : '#0070f3';

              return (
                <Reveal key={item.title} delay={(i % 3) * 100} className="min-w-0">
                  <div className="card-surface group rounded-[var(--radius-lg)] p-3 border border-[var(--border)] hover:border-[var(--accent)]/40 transition-all duration-300 h-full flex flex-col justify-between shadow-md">
                    <div>
                      {/* Visual Card */}
                      <button
                        type="button"
                        aria-label={`View ${item.title} project details`}
                        onClick={() => setActiveModalProject(item)}
                        className="relative mb-4 block h-60 w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-white p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-focus)]"
                      >
                        <ProjectPhoto
                          src={item.image_url || '/images/branding/branding-hero.webp'}
                          alt={item.title}
                          division={item.division || brand.id}
                          badge={item.category}
                          aspect="h-full w-full"
                          fit="contain"
                        />
                      </button>

                      {/* Metadata Header */}
                      <div className="px-2">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span
                            className="font-mono text-[10px] uppercase tracking-widest font-bold"
                            style={{ color: accentTone }}
                          >
                            {item.category}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--bg-soft)] text-[var(--text-muted)] border border-[var(--border)]">
                            {item.sector}
                          </span>
                        </div>

                        <h3 className="font-display text-lg font-bold text-[var(--text)] group-hover:text-[var(--accent-text)] transition-colors mb-2 leading-snug">
                          {item.title}
                        </h3>

                        <p className="text-xs text-[var(--text-muted)] leading-relaxed mb-4 line-clamp-3">
                          {item.blurb}
                        </p>
                      </div>
                    </div>

                    {/* Card Footer: Metrics & Specs Trigger */}
                    <div className="px-2 pt-4 border-t border-[var(--border)] mt-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-4">
                        <div>
                          <span className="font-mono text-[9px] text-[var(--text-muted)] uppercase block">
                            Volume
                          </span>
                          <span className="font-mono font-bold text-[var(--text)]">
                            {item.volume}
                          </span>
                        </div>
                        <div>
                          <span className="font-mono text-[9px] text-[var(--text-muted)] uppercase block">
                            Turnaround
                          </span>
                          <span className="font-mono font-bold text-[var(--text)]">
                            {item.deadline}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <button
                          onClick={() => setActiveModalProject(item)}
                          className="inline-flex min-h-11 items-center text-xs font-semibold text-[var(--accent-text)] hover:underline gap-1"
                        >
                          Technical Spec Sheet
                          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                            <path d="M4 10h12m-5-5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>

                        <Link
                          href={`/book?brand=${item.division || brand.id}&service=${encodeURIComponent(
                            item.title
                          )}`}
                          className="btn-secondary inline-flex min-h-11 items-center text-[11px] font-mono py-1 px-3 rounded"
                        >
                          Quote This
                        </Link>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        ) : (
          /* ── 2. COMPLETE WORKS & CATALOG ARCHIVE GRID ───────────────── */
          <div>
            {filteredCatalogItems.length === 0 ? (
              <div className="text-center py-16 card-surface rounded-2xl border border-[var(--border)]">
                <p className="text-sm text-[var(--text-muted)] font-mono mb-3">
                  No catalog items found matching your current filter.
                </p>
                <button
                  onClick={() => {
                    setCatalogSubcategory('all');
                    setCatalogSearch('');
                  }}
                  className="btn-secondary text-xs"
                >
                  Reset Catalog Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 keep-cols gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
                {filteredCatalogItems.map((item, idx) => {
                  const divColor =
                    item.division === 'signage'
                      ? '#0070f3'
                      : item.division === 'branding'
                      ? '#c8960c'
                      : '#9B2345';
                  const isPricedBranding = item.division === 'branding' && Boolean(item.priceKes && item.priceKes > 0);
                  const quoteHref = `/book?brand=${item.division}&service=${encodeURIComponent(`${item.title} (SKU: ${item.sku})`)}`;
                  const compareKey = getCatalogComparisonKey(item);
                  const isSelectedForComparison = comparisonKeys.includes(compareKey);
                  const compareDisabled = !isSelectedForComparison && (
                    comparisonItems.length >= 3
                    || (comparisonDivision !== undefined && comparisonDivision !== item.division)
                  );

                  return (
                    <Reveal key={item.id} delay={(idx % 4) * 60}>
                      <div className="card-surface group flex h-full flex-col justify-between rounded-xl border border-[var(--border)] p-2.5 shadow-xs transition-all duration-300 hover:border-[var(--accent)]/50 sm:p-3">
                        <div>
                          {/* Image Container */}
                          <button
                            type="button"
                            aria-haspopup="dialog"
                            aria-label={`View ${item.title} product details`}
                            onClick={() => setActiveCatalogModalItem(item)}
                            className="group/details relative aspect-square w-full cursor-pointer overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] p-0 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
                          >
                            <Image
                              src={item.image}
                              alt={item.title}
                              fill
                              className="object-contain p-2 transition-opacity duration-200 group-hover/details:opacity-90"
                              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                            />
                            <span aria-hidden="true" className="absolute left-2 top-2 inline-block max-w-[calc(100%-1rem)] truncate whitespace-nowrap rounded bg-black/70 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-white backdrop-blur-xs">
                              {item.badge}
                            </span>
                            <span aria-hidden="true" className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-1 font-mono text-[9px] text-white opacity-0 transition-opacity group-hover/details:opacity-100 group-focus-visible/details:opacity-100">
                              View details
                              <svg viewBox="0 0 16 16" className="ml-1 inline h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <circle cx="7" cy="7" r="4.25" />
                                <path d="m10.25 10.25 3 3" strokeLinecap="round" />
                              </svg>
                            </span>
                          </button>

                          {/* SKU & Category */}
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="font-mono text-[10px] font-bold text-[var(--text-muted)]">
                              {item.sku}
                            </span>
                            {!isDivisionScoped && (
                              <span
                                className="font-mono text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded"
                                style={{ color: divColor, backgroundColor: `${divColor}15` }}
                              >
                                {item.division}
                              </span>
                            )}
                          </div>

                          <h4
                            className="mb-2 line-clamp-2 font-display text-xs font-bold leading-snug text-[var(--text)] transition-colors group-hover:text-[var(--accent-text)] sm:text-sm"
                          >
                            {item.title}
                          </h4>

                          {/* Specs */}
                          <ul className="mb-3 space-y-1 font-mono text-[9px] text-[var(--text-muted)] sm:text-[10px]">
                            {item.specs.slice(0, 2).map((sp, sIdx) => (
                              <li key={sIdx} className="truncate">
                                <span aria-hidden="true" className="mr-1.5 inline-block h-1 w-1 rounded-full bg-current align-middle" />
                                {sp}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Card Bottom: Price, lead time and next steps */}
                        <div className="space-y-2 border-t border-[var(--border)] pt-2.5 sm:space-y-3 sm:pt-3">
                          <div className="flex items-start justify-between gap-1.5 sm:gap-2">
                            <div className="min-w-0">
                              <span className="block font-mono text-[9px] text-[var(--text-muted)] uppercase">
                                {item.priceKes ? 'Indicative unit price' : 'Pricing'}
                              </span>
                              <span className="block text-[10px] font-bold leading-snug text-[var(--text)] sm:text-xs">
                                {item.priceKes ? `From KES ${item.priceKes.toLocaleString()}` : 'Custom quotation'}
                              </span>
                            </div>
                            <div className="min-w-0 text-right">
                              <span className="block font-mono text-[9px] text-[var(--text-muted)] uppercase">Lead time</span>
                              <span className="whitespace-nowrap text-[8px] font-semibold leading-snug text-[var(--text)] sm:text-[11px]">{item.turnaround}</span>
                            </div>
                          </div>

                          <div className="space-y-2">
                            {item.division === 'awards' ? (
                              <a
                                href={buildWhatsAppUrl(
                                  buildWhatsAppMessage(`I'm interested in ${item.title} (SKU: ${item.sku}). Please share details and pricing.`, brand.name),
                                  brand.contactPhone,
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-2 text-[10px] font-bold text-white shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)] focus-visible:ring-offset-2 sm:text-[11px]"
                                style={{ backgroundColor: divColor }}
                              >
                                Get a quote
                                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                                  <path d="M6 3h7v7m0-7L5 11" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              </a>
                            ) : (
                              <Link
                                href={quoteHref}
                                className={`flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-2 text-[10px] font-bold shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)] focus-visible:ring-offset-2 sm:text-[11px] ${
                                  item.division === 'branding' ? 'text-[var(--accent-ink)]' : 'text-white'
                                }`}
                                style={{ backgroundColor: divColor }}
                              >
                                Get a quote
                                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                  <path d="M4 10h12m-5-5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              </Link>
                            )}

                            {item.division !== 'awards' && (
                              <div className={`grid keep-cols gap-2 ${isPricedBranding ? 'grid-cols-2' : 'grid-cols-1'}`}>
                                {isPricedBranding && (
                                  <button
                                    type="button"
                                    aria-label={`Add ${item.title} to cart`}
                                    title="Add to cart"
                                    onClick={() => addBrandingProductToCart(item)}
                                    className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg border border-[var(--border)] px-1.5 text-[10px] font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)] max-[360px]:gap-0 sm:gap-1.5 sm:px-2 sm:text-[11px]"
                                  >
                                    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                                      <path d="M4 7h12l-.8 10H4.8L4 7Z" strokeLinejoin="round" />
                                      <path d="M7 7V5a3 3 0 0 1 6 0v2" strokeLinecap="round" />
                                    </svg>
                                    <span className="max-[360px]:sr-only sm:hidden">Cart</span>
                                    <span className="hidden sm:inline">Add to cart</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  aria-label={`${isSelectedForComparison ? 'Remove' : 'Add'} ${item.title} ${isSelectedForComparison ? 'from' : 'to'} comparison`}
                                  aria-pressed={isSelectedForComparison}
                                  disabled={compareDisabled}
                                  title={
                                    comparisonItems.length >= 3 && !isSelectedForComparison
                                      ? 'Remove an item from the comparison before adding another.'
                                      : comparisonDivision && comparisonDivision !== item.division
                                        ? `Compare ${comparisonDivision} products together. Clear the list to compare ${item.division} products.`
                                        : isSelectedForComparison
                                          ? 'Remove from comparison'
                                          : 'Add to comparison'
                                  }
                                  onClick={() => toggleComparisonItem(item)}
                                  className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg border px-1.5 text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)] disabled:cursor-not-allowed disabled:opacity-60 max-[360px]:gap-0 sm:gap-1.5 sm:px-2 sm:text-[11px] ${
                                    isSelectedForComparison
                                      ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--text)]'
                                      : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]'
                                  }`}
                                >
                                  <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                                    {isSelectedForComparison ? (
                                      <path d="m4 10 4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
                                    ) : (
                                      <>
                                        <rect x="3" y="4" width="14" height="12" rx="1.5" />
                                        <path d="M10 4v12" />
                                      </>
                                    )}
                                  </svg>
                                  <span className="max-[360px]:sr-only sm:hidden">
                                    {isSelectedForComparison ? 'Selected' : 'Compare'}
                                  </span>
                                  <span className="hidden sm:inline">
                                    {isSelectedForComparison ? 'Selected to compare' : 'Add to compare'}
                                  </span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {isComparisonOpen && comparisonItems.length > 0 && (
          <section
            ref={comparisonPanelRef}
            id="catalog-comparison"
            aria-labelledby="catalog-comparison-heading"
            className="scroll-mt-24 mt-10 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-lg sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 id="catalog-comparison-heading" className="font-display text-xl font-bold text-[var(--text)]">
                  Compare selected products
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                  Review the same details for each option. Prices are indicative where shown; final specifications and pricing are confirmed by the team.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsComparisonOpen(false)}
                className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border)] px-3 text-xs font-semibold text-[var(--text-muted)] transition-colors hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)]"
              >
                Close comparison
              </button>
            </div>

            <p className="mt-4 text-xs text-[var(--text-muted)] md:hidden">
              Swipe horizontally to review all columns.
            </p>
            <div
              className="mt-3 overflow-x-auto rounded-xl border border-[var(--border)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)]"
              tabIndex={0}
              aria-label="Scrollable product comparison table"
            >
              <table className="w-full min-w-[700px] table-fixed border-collapse text-left text-xs">
                <caption className="sr-only">
                  Comparison of {comparisonItems.length} selected {comparisonDivision} catalog products
                </caption>
                <thead>
                  <tr className="bg-[var(--bg-soft)]">
                    <th scope="col" className="w-32 border-b border-r border-[var(--border)] p-3 font-semibold text-[var(--text)]">
                      Product details
                    </th>
                    {comparisonItems.map((item) => (
                      <th
                        key={`${item.division}:${item.id}`}
                        scope="col"
                        className="min-w-52 border-b border-[var(--border)] p-3 align-top"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span>
                            <span className="block font-semibold leading-snug text-[var(--text)]">{item.title}</span>
                            <span className="mt-1 block font-mono text-[10px] font-normal text-[var(--text-muted)]">
                              SKU: {item.sku}
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleComparisonItem(item)}
                            aria-label={`Remove ${item.title} from comparison`}
                            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)]"
                          >
                            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                              <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
                            </svg>
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[var(--border)]">
                    <th scope="row" className="border-r border-[var(--border)] p-3 font-semibold text-[var(--text)]">Category</th>
                    {comparisonItems.map((item) => (
                      <td key={`${item.division}:${item.id}:category`} className="p-3 align-top text-[var(--text-muted)]">{item.category}</td>
                    ))}
                  </tr>
                  <tr className="border-b border-[var(--border)] bg-[var(--bg-soft)]/50">
                    <th scope="row" className="border-r border-[var(--border)] p-3 font-semibold text-[var(--text)]">Price</th>
                    {comparisonItems.map((item) => (
                      <td key={`${item.division}:${item.id}:price`} className="p-3 align-top text-[var(--text-muted)]">
                        {item.priceKes && item.priceKes > 0
                          ? `Indicative KES ${item.priceKes.toLocaleString()} per unit`
                          : 'Custom quotation'}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-[var(--border)]">
                    <th scope="row" className="border-r border-[var(--border)] p-3 font-semibold text-[var(--text)]">Turnaround</th>
                    {comparisonItems.map((item) => (
                      <td key={`${item.division}:${item.id}:turnaround`} className="p-3 align-top text-[var(--text-muted)]">{item.turnaround}</td>
                    ))}
                  </tr>
                  <tr className="border-b border-[var(--border)] bg-[var(--bg-soft)]/50">
                    <th scope="row" className="border-r border-[var(--border)] p-3 font-semibold text-[var(--text)]">Description</th>
                    {comparisonItems.map((item) => (
                      <td key={`${item.division}:${item.id}:description`} className="p-3 align-top leading-relaxed text-[var(--text-muted)]">
                        {item.description || 'Details confirmed with your project requirements.'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" className="border-r border-[var(--border)] p-3 font-semibold text-[var(--text)]">Specifications</th>
                    {comparisonItems.map((item) => (
                      <td key={`${item.division}:${item.id}:specs`} className="p-3 align-top">
                        <ul className="space-y-2 text-[var(--text-muted)]">
                          {item.specs.map((spec, index) => (
                            <li key={`${item.division}:${item.id}:spec:${index}`} className="leading-relaxed">{spec}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-[var(--border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                Selected products will be included in the quote request. No contact details are added to the link.
              </p>
              <Link
                href={comparisonQuoteHref}
                className="btn-primary inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-xs font-semibold"
              >
                Request a quote for these
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M4 10h12m-5-5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
          </section>
        )}

        {comparisonItems.length > 0 && (
          <aside
            aria-label="Product comparison shortlist"
            className="fixed inset-x-3 bottom-[calc(8rem+env(safe-area-inset-bottom,0px))] z-30 mx-auto max-w-5xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 pr-16 shadow-2xl md:bottom-4 md:flex md:items-center md:justify-between md:gap-4 md:px-5"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--text)]" aria-live="polite">
                {comparisonItems.length} of 3 products selected
              </p>
              <p className="mt-0.5 text-xs leading-snug text-[var(--text-muted)]">
                {comparisonItems.length === 3
                  ? 'Maximum of 3 products per comparison.'
                  : 'Compare one division at a time. Clear to switch.'}
              </p>
            </div>
            <div className="mt-3 flex shrink-0 gap-2 md:mt-0">
              <button
                type="button"
                onClick={() => {
                  setComparisonKeys([]);
                  setIsComparisonOpen(false);
                }}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--border)] px-3 text-xs font-semibold text-[var(--text-muted)] transition-colors hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-focus)]"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={openComparison}
                className="btn-primary inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold"
              >
                Compare products
                <span aria-hidden="true">({comparisonItems.length})</span>
              </button>
            </div>
          </aside>
        )}

        {/* ── Detailed Modal Spec Sheet (Case Studies) ─────────────────── */}
        {activeModalProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
            <div
              data-portfolio-dialog
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-details-title"
              className="bg-[var(--surface)] border-2 border-[var(--accent)] rounded-[var(--radius-lg)] max-w-2xl w-full p-6 md:p-8 max-h-[90vh] overflow-y-auto shadow-2xl relative"
            >
              <div className="flex items-start justify-between gap-4 mb-6 pb-4 border-b border-[var(--border)]">
                <div>
                  <span
                    className="font-mono text-xs uppercase tracking-widest font-bold block mb-1"
                    style={{
                      color:
                        activeModalProject.division === 'branding'
                          ? '#c8960c'
                          : activeModalProject.division === 'awards'
                          ? '#9B2345'
                          : '#0070f3',
                    }}
                  >
                    {activeModalProject.category} · {activeModalProject.sector}
                  </span>
                  <h3 id="project-details-title" className="font-display text-2xl text-[var(--text)] font-bold">
                    {activeModalProject.title}
                  </h3>
                </div>
                <button
                  onClick={() => setActiveModalProject(null)}
                  type="button"
                  aria-label="Close project details"
                  data-portfolio-modal-close
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-[var(--bg-soft)] text-[var(--text)] hover:bg-[var(--border)]"
                >
                  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[var(--border)] bg-white">
                  <Image
                    src={activeModalProject.image_url || '/images/branding/branding-hero.webp'}
                    alt={activeModalProject.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 600px"
                    className="object-contain"
                  />
                </div>

                <div>
                  <h4 className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)] mb-2">
                    Project Overview
                  </h4>
                  <p className="text-sm text-[var(--text)] leading-relaxed">
                    {activeModalProject.blurb}
                  </p>
                </div>

                {activeModalProject.outcome && (
                  <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs">
                    <span className="font-bold text-emerald-500 block mb-1">
                      Verified Delivery Outcome:
                    </span>
                    <span className="text-[var(--text)]">{activeModalProject.outcome}</span>
                  </div>
                )}

                {/* Technical Specs List */}
                {activeModalProject.specs && (
                  <div>
                    <h4 className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)] mb-3">
                      Engineering &amp; Material Specifications
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {activeModalProject.specs.map((sp) => (
                        <div
                          key={sp.label}
                          className="p-3 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] text-xs"
                        >
                          <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase block mb-0.5">
                            {sp.label}
                          </span>
                          <span className="font-medium text-[var(--text)]">{sp.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] block">Total Units</span>
                    <strong className="text-[var(--text)]">{activeModalProject.volume}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] block">Lead Time</span>
                    <strong className="text-[var(--text)]">{activeModalProject.deadline}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--text-muted)] block">Materials</span>
                    <strong className="text-[var(--text)] truncate block">
                      {activeModalProject.materials}
                    </strong>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--border)]">
                  <button
                    onClick={() => setActiveModalProject(null)}
                    className="btn-ghost text-xs"
                  >
                    Close Sheet
                  </button>

                  <Link
                    href={`/book?brand=${activeModalProject.division || brand.id}&service=${encodeURIComponent(
                      activeModalProject.title
                    )}`}
                    className="btn-primary inline-flex items-center gap-2 text-xs font-semibold py-2.5 px-6"
                  >
                    Configure Similar Order in TouchDesk
                    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path d="M4 10h12m-5-5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Catalog Item Zoom Modal ───────────────────────────────── */}
        {activeCatalogModalItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
            <div
              data-portfolio-dialog
              role="dialog"
              aria-modal="true"
              aria-labelledby="catalog-item-title"
              className="bg-[var(--surface)] border-2 border-[var(--border)] rounded-2xl max-w-2xl w-full p-6 md:p-8 max-h-[90vh] overflow-y-auto shadow-2xl relative"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] font-bold block mb-1">
                    {activeCatalogModalItem.sku} · {activeCatalogModalItem.category}
                  </span>
                  <h3 id="catalog-item-title" className="font-display text-2xl text-[var(--text)] font-bold">
                    {activeCatalogModalItem.title}
                  </h3>
                </div>
                <button
                  onClick={() => setActiveCatalogModalItem(null)}
                  type="button"
                  aria-label="Close catalog item details"
                  data-portfolio-modal-close
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-[var(--bg-soft)] text-[var(--text)] hover:bg-[var(--border)]"
                >
                  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
                  </svg>
                </button>
              </div>

              <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-black/40 border border-[var(--border)] mb-5">
                <Image
                  src={activeCatalogModalItem.image}
                  alt={activeCatalogModalItem.title}
                  fill
                  className="object-contain"
                />
              </div>

              <div className="space-y-4">
                {activeCatalogModalItem.description && (
                  <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                    {activeCatalogModalItem.description}
                  </p>
                )}

                <div>
                  <h4 className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)] mb-2">
                    Production &amp; Material Specifications
                  </h4>
                  <ul className="space-y-1.5 text-xs text-[var(--text)] font-mono">
                    {activeCatalogModalItem.specs.map((sp, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <span className="text-[var(--accent-text)] font-bold">✔</span>
                        <span>{sp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-soft)] border border-[var(--border)] text-xs font-mono">
                  <span>Standard Production Turnaround:</span>
                  <span className="font-bold text-[var(--text)]">
                    {activeCatalogModalItem.turnaround}
                  </span>
                </div>

                {activeCatalogModalItem.priceKes && activeCatalogModalItem.priceKes > 0 && (
                  <div className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] p-3">
                    <span className="text-xs text-[var(--text-muted)]">Indicative unit price</span>
                    <span className="font-semibold text-[var(--text)]">KES {activeCatalogModalItem.priceKes.toLocaleString()}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border)]">
                  <button
                    onClick={() => setActiveCatalogModalItem(null)}
                    className="btn-ghost text-xs"
                  >
                    Close
                  </button>
                  <div className="flex flex-wrap gap-2">
                    {activeCatalogModalItem.division === 'branding'
                      && activeCatalogModalItem.priceKes
                      && activeCatalogModalItem.priceKes > 0 && (
                        <button
                          type="button"
                          onClick={() => addBrandingProductToCart(activeCatalogModalItem)}
                          className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]"
                        >
                          Add to cart
                        </button>
                      )}
                    {activeCatalogModalItem.division === 'awards' ? (
                      <a
                        href={buildWhatsAppUrl(
                          buildWhatsAppMessage(`I'm looking for something similar to ${activeCatalogModalItem.title} (code: ${activeCatalogModalItem.sku}). Please share the available options and a quote.`, brand.name),
                          brand.contactPhone,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary inline-flex min-h-11 items-center gap-2 px-6 py-2.5 text-xs font-semibold"
                      >
                        Ask for something similar
                        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                          <path d="M6 3h7v7m0-7L5 11" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </a>
                    ) : (
                      <Link
                        href={`/book?brand=${activeCatalogModalItem.division}&service=${encodeURIComponent(`Something similar to ${activeCatalogModalItem.title} (SKU: ${activeCatalogModalItem.sku})`)}`}
                        className="btn-primary inline-flex min-h-11 items-center gap-2 px-6 py-2.5 text-xs font-semibold"
                      >
                        Ask for something similar
                        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                          <path d="M4 10h12m-5-5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Fast Quote Section */}
        {!limit && (
          <div className="mt-20 pt-16 border-t border-[var(--border)]">
            <Reveal>
              <div className="text-center mb-12">
                <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-text)] block mb-2 font-semibold">
                  TouchDesk Direct Dispatch
                </span>
                <h2 className="font-display text-3xl md:text-4xl text-[var(--text)] mb-3">
                  Have a similar project in mind?
                </h2>
                <p className="text-lead max-w-xl mx-auto">
                  Submit your preliminary requirements below. Our Nairobi estimation team will generate your formal proposal and 3D visual proof.
                </p>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <FastQuoteWidget
                initialBrand={brand.id === 'signage' ? 'signage' : 'branding'}
                showDivisionSelector={false}
              />
            </Reveal>
          </div>
        )}
        <BrandingCartDrawer
          open={isBrandingCartOpen}
          items={brandingCartItems}
          error={cartQuoteError}
          onClose={() => setIsBrandingCartOpen(false)}
          onQuantityChange={changeBrandingCartQuantity}
          onRemove={(id) => setBrandingCartItems((current) => current.filter((item) => item.id !== id))}
          onRequestQuote={requestBrandingCartQuote}
        />
      </div>
    </section>
  );
}
