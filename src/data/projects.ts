import { COMPANY_CONFIG } from '../config/company';
import type { PropertySector } from '../config/calculatorConfig';

export interface SolarProject {
  slug: string;
  title: string;
  category: PropertySector;
  categoryLabel: string;
  location: string;
  capacityLabel: string;
  roofArchitecture: string;
  statusLabel: string;
  isReferenceArchetype: boolean;
  image: string;
  shortDescription: string;
  overview: string;
  challenge: string;
  engineeringApproach: string;
  systemComponents: string[];
  deliverables: {
    label: string;
    value: string;
  }[];
  mapRegion: {
    x: number;
    y: number;
    zoneLabel: string;
  };
}

/**
 * CITY SOLAR project showcase entries.
 * Marked explicitly as Architectural Reference Archetypes until verified
 * completed CITY SOLAR project photography, locations, and commissioned kWp
 * records are supplied for publication.
 */
export const SOLAR_PROJECTS: SolarProject[] = [
  {
    slug: 'coastal-concrete-residence',
    title: 'Coastal Concrete Pavilion',
    category: 'residential',
    categoryLabel: 'Residential Solar',
    location: 'Confirmed project location pending',
    capacityLabel: '8 – 12 kWp Reference Class',
    roofArchitecture: 'Low-slope cantilevered standing-seam roof',
    statusLabel: 'Architectural Reference Concept',
    isReferenceArchetype: true,
    image: COMPANY_CONFIG.media.heroVilla,
    shortDescription:
      'Flush-mounted all-black monocrystalline array integrated cleanly with board-formed concrete and bronze glazing.',
    overview:
      'Designed to demonstrate how residential rooftop solar preserves clean architectural sightlines while covering daytime HVAC, induction cooking, and evening EV charging via hybrid battery storage.',
    challenge:
      'Coastal residences demand corrosion-resistant anodized mounting hardware, wind-uplift engineering, and zero visible conduit runs across architectural fascia lines.',
    engineeringApproach:
      'Low-profile dark clamping rails follow the cantilevered roof pitch with concealed roof-penetration flashing and an interior utility-room hybrid inverter and LFP battery stack.',
    systemComponents: [
      'All-black N-type monocrystalline array',
      'Hybrid string inverter with dual MPPT',
      'Modular LFP battery reserve',
      'Whole-home CT energy metering',
    ],
    deliverables: [
      { label: 'Target Sector', value: 'Single-family residence' },
      { label: 'Array Class', value: '8 – 12 kWp' },
      { label: 'Storage Readiness', value: '10 – 20 kWh LFP' },
      { label: 'Record Type', value: 'Reference archetype' },
    ],
    mapRegion: { x: 24, y: 58, zoneLabel: 'Coastal Residential Zone' },
  },
  {
    slug: 'timber-limestone-estate',
    title: 'Timber & Limestone Residence',
    category: 'residential',
    categoryLabel: 'Residential Solar',
    location: 'Confirmed project location pending',
    capacityLabel: '6 – 10 kWp Reference Class',
    roofArchitecture: 'Pitched dark standing-seam metal roof',
    statusLabel: 'Architectural Reference Concept',
    isReferenceArchetype: true,
    image: COMPANY_CONFIG.media.residential,
    shortDescription:
      'Non-penetrating standing-seam solar integration paired with quiet evening energy storage.',
    overview:
      'Showcases non-penetrating standing-seam clamp installation that protects the roof membrane while aligning module borders symmetrically along the primary south-facing roof plane.',
    challenge:
      'Preserving the crisp standing-seam aesthetic and natural timber facade without bulky exterior electrical enclosures.',
    engineeringApproach:
      'Clamp-mounted dark rails eliminate roof penetrations; DC cabling routes discreetly beneath the array directly to the plant room.',
    systemComponents: [
      'Non-penetrating standing-seam rail clamps',
      'High-efficiency dark glass modules',
      'Quiet passively cooled hybrid inverter',
      'Smart evening load management',
    ],
    deliverables: [
      { label: 'Target Sector', value: 'Architectural home' },
      { label: 'Array Class', value: '6 – 10 kWp' },
      { label: 'Roof Attachment', value: 'Non-penetrating seam clamps' },
      { label: 'Record Type', value: 'Reference archetype' },
    ],
    mapRegion: { x: 42, y: 42, zoneLabel: 'Suburban Architectural Zone' },
  },
  {
    slug: 'corporate-campus-headquarters',
    title: 'Corporate Campus Rooftop Array',
    category: 'commercial',
    categoryLabel: 'Commercial Solar',
    location: 'Confirmed project location pending',
    capacityLabel: '120 – 250 kWp Reference Class',
    roofArchitecture: 'Multi-wing flat membrane commercial deck',
    statusLabel: 'Architectural Reference Concept',
    isReferenceArchetype: true,
    image: COMPANY_CONFIG.media.commercial,
    shortDescription:
      'Ballasted east-west rooftop array engineered around daytime commercial HVAC and office load curves.',
    overview:
      'Commercial offices consume peak electricity precisely when solar irradiance is highest. An east-west ballasted geometry maximizes usable rooftop density without penetrating the roof waterproofing membrane.',
    challenge:
      'Balancing high array density, HVAC unit setbacks, firefighter access walkways, and strict structural roof load limits.',
    engineeringApproach:
      'Aerodynamic low-tilt ballasted frames paired with three-phase commercial string inverters and export-limiting CT controls.',
    systemComponents: [
      'East-west aerodynamic ballasted racking',
      'Three-phase commercial string inverters',
      'Automated grid-export & demand control',
      'Facility-level telemetry dashboard',
    ],
    deliverables: [
      { label: 'Target Sector', value: 'Commercial headquarters' },
      { label: 'Array Class', value: '120 – 250 kWp' },
      { label: 'Daytime Alignment', value: 'Peak office load profile' },
      { label: 'Record Type', value: 'Reference archetype' },
    ],
    mapRegion: { x: 64, y: 36, zoneLabel: 'Metropolitan Commercial Corridor' },
  },
  {
    slug: 'clean-tech-production-facility',
    title: 'Industrial Production & Logistics Hub',
    category: 'industrial',
    categoryLabel: 'Industrial Solar',
    location: 'Confirmed project location pending',
    capacityLabel: '500 kWp – 2.5 MWp Reference Class',
    roofArchitecture: 'Wide-span trapezoidal metal industrial roof',
    statusLabel: 'Architectural Reference Concept',
    isReferenceArchetype: true,
    image: COMPANY_CONFIG.media.industrial,
    shortDescription:
      'High-capacity industrial solar infrastructure designed for continuous daytime manufacturing loads.',
    overview:
      'Large industrial facilities offer expansive structural rooflines suited for megawatt-scale self-consumption systems that stabilize daytime electricity costs and support corporate decarbonization reporting.',
    challenge:
      'Managing high-voltage interconnection, continuous plant operations during construction, and structural purlin load distribution.',
    engineeringApproach:
      'Phased installation zones maintain zero plant downtime, supported by structural engineering sign-off, central protection relays, and multi-inverter string monitoring.',
    systemComponents: [
      'High-output bifacial or N-type commercial modules',
      'Multi-inverter three-phase 400V/MV architecture',
      'Grid protection relay & SCADA telemetry',
      'Scheduled O&M inspection readiness',
    ],
    deliverables: [
      { label: 'Target Sector', value: 'Industrial & logistics' },
      { label: 'Array Class', value: '500 kWp – 2.5 MWp' },
      { label: 'Grid Interface', value: 'Zero-export or grid-synced' },
      { label: 'Record Type', value: 'Reference archetype' },
    ],
    mapRegion: { x: 78, y: 62, zoneLabel: 'Industrial & Port Infrastructure Zone' },
  },
];
