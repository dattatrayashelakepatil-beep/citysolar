export type ProductCategory = 'panels' | 'inverters' | 'batteries' | 'monitoring';

export interface EquipmentSpecField {
  label: string;
  value: string;
}

export interface SolarProduct {
  id: string;
  category: ProductCategory;
  categoryLabel: string;
  name: string;
  tagline: string;
  summary: string;
  theme: 'dark' | 'light';
  modelType: 'panel' | 'inverter' | 'battery' | 'monitoring';
  specs: EquipmentSpecField[];
  highlights: string[];
  configNote: string;
}

/**
 * Equipment architecture catalog.
 * Specification slots follow CITY SOLAR engineering standards; replace
 * manufacturer and model placeholders with approved supply partner datasheets.
 */
export const SOLAR_PRODUCTS: SolarProduct[] = [
  {
    id: 'monocrystalline-panel',
    category: 'panels',
    categoryLabel: 'Solar Panels',
    name: 'All-Black N-Type Monocrystalline Module',
    tagline: 'Architectural flush-frame photovoltaic surface engineered for clean rooftops.',
    summary:
      'Low-glare anti-reflective tempered glass paired with dark anodized aluminum framing and high-density N-type silicon cells. Designed to integrate cleanly into contemporary rooflines while resisting coastal corrosion and thermal cycling.',
    theme: 'dark',
    modelType: 'panel',
    specs: [
      { label: 'Manufacturer', value: 'Configured Tier-1 Supply Partner' },
      { label: 'Model', value: 'Assigned per site engineering schedule' },
      { label: 'Rated Power', value: '440 – 580 Wp (project-matched)' },
      { label: 'Module Efficiency', value: '22.0 – 22.8% N-type class' },
      { label: 'Product Warranty', value: 'Per approved manufacturer schedule' },
    ],
    highlights: [
      'Low temperature coefficient for consistent afternoon output',
      'Concealed dark racking clamps for uninterrupted roofline geometry',
      'Half-cut cell layout reduces output loss under partial shading',
    ],
    configNote:
      'Exact SKU, datasheet PDF, and regional warranty terms are confirmed during system design.',
  },
  {
    id: 'hybrid-inverter',
    category: 'inverters',
    categoryLabel: 'Inverters',
    name: 'Hybrid Smart String Inverter',
    tagline: 'High-efficiency DC-to-AC conversion with multi-MPPT string intelligence.',
    summary:
      'Converts direct current from rooftop arrays into grid-synchronized alternating current with minimal acoustic signature. Built-in dual or multi-MPPT tracking optimizes separate roof orientations while preparing the property for battery storage.',
    theme: 'light',
    modelType: 'inverter',
    specs: [
      { label: 'Manufacturer', value: 'Configured Tier-1 Inverter Partner' },
      { label: 'Model', value: 'Single- or three-phase (site-sized)' },
      { label: 'Inverter Category', value: 'Hybrid / Grid-Interactive String' },
      { label: 'Max Efficiency', value: '97.6 – 98.4% weighted class' },
      { label: 'Monitoring Features', value: 'Real-time string & consumption telemetry' },
      { label: 'Warranty', value: 'Per approved manufacturer schedule' },
    ],
    highlights: [
      'Passive or whisper-quiet thermal management for residential walls',
      'Integrated DC arc-fault detection and rapid shutdown readiness',
      'Native AC/DC coupling for straightforward storage expansion',
    ],
    configNote:
      'Inverter phase, export limiting, and grid-code profile are matched to local utility rules.',
  },
  {
    id: 'battery-storage',
    category: 'batteries',
    categoryLabel: 'Battery Storage',
    name: 'Modular LFP Energy Storage Unit',
    tagline: 'Cobalt-free lithium iron phosphate reserve for evening autonomy and backup.',
    summary:
      'Stores surplus daytime solar generation in thermally stable LFP modules so your home or business continues running on clean energy after sunset. Scalable architecture lets capacity grow alongside EV charging or expanded loads.',
    theme: 'dark',
    modelType: 'battery',
    specs: [
      { label: 'Manufacturer', value: 'Configured Tier-1 Storage Partner' },
      { label: 'Model', value: 'Modular stackable enclosure' },
      { label: 'Storage Capacity', value: '10 – 40+ kWh (scalable blocks)' },
      { label: 'Backup Functionality', value: 'Essential circuits or whole-site switchover' },
      { label: 'Compatibility', value: 'Hybrid inverter & AC-coupled retrofits' },
      { label: 'Warranty', value: 'Per cycle & years manufacturer schedule' },
    ],
    highlights: [
      'Thermally stable LFP chemistry suitable for garage or utility walls',
      'Automated time-of-use dispatch aligned with evening tariffs',
      'Weather-sealed architectural enclosure with concealed conduit entry',
    ],
    configNote:
      'Backup circuit design and storage sizing depend on switchboard architecture and load profile.',
  },
  {
    id: 'energy-monitoring',
    category: 'monitoring',
    categoryLabel: 'Monitoring Systems',
    name: 'Site Energy Gateway & Telemetry',
    tagline: 'Clear visibility across generation, building consumption, storage, and grid flow.',
    summary:
      'Connects your inverter, smart meter, and optional battery into a unified energy ledger. Homeowners and facility managers can inspect live solar yield, verify self-consumption ratios, and receive proactive performance alerts.',
    theme: 'light',
    modelType: 'monitoring',
    specs: [
      { label: 'Manufacturer', value: 'Matched to inverter platform' },
      { label: 'Model', value: 'CT-metered gateway & cloud portal' },
      { label: 'Telemetry Scope', value: 'Generation, load, import, export, SoC' },
      { label: 'Connectivity', value: 'Ethernet, Wi-Fi, optional cellular' },
      { label: 'Warranty', value: 'Per manufacturer hardware warranty' },
    ],
    highlights: [
      'Circuit-level load visibility with split-core CT metering',
      'Remote fault diagnostics supporting CITY SOLAR aftercare',
      'Exportable monthly energy summaries for commercial reporting',
    ],
    configNote:
      'Monitoring portal access is commissioned and demonstrated during customer handover.',
  },
];
