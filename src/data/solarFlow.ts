export type SolarComponentKey =
  | 'sun'
  | 'panels'
  | 'dc-bus'
  | 'inverter'
  | 'building'
  | 'battery-grid';

export interface SolarFlowStage {
  index: number;
  code: string;
  componentKey: SolarComponentKey;
  title: string;
  shortLabel: string;
  explanation: string;
  technicalNote: string;
}

export const SOLAR_FLOW_STAGES: SolarFlowStage[] = [
  {
    index: 0,
    code: '01',
    componentKey: 'sun',
    title: 'Sunlight reaches the array',
    shortLabel: 'Sunlight',
    explanation:
      'Daylight irradiance strikes the anti-reflective glass of the rooftop array, delivering clean photon energy across the roof plane.',
    technicalNote: 'Active throughout daylight hours — including diffused sky light on overcast days.',
  },
  {
    index: 1,
    code: '02',
    componentKey: 'panels',
    title: 'Panels generate DC electricity',
    shortLabel: 'Solar Panels',
    explanation:
      'Monocrystalline silicon cells excite electrons upon absorbing photons, generating steady direct current (DC) electrical output.',
    technicalNote: 'Stringed in balanced groups matched to roof orientation and shading geometry.',
  },
  {
    index: 2,
    code: '03',
    componentKey: 'dc-bus',
    title: 'DC energy routes to the inverter',
    shortLabel: 'DC Flow',
    explanation:
      'Protected rooftop conduit carries direct current safely from the array isolator down into the building plant area.',
    technicalNote: 'UV-rated cabling with dedicated DC isolation and surge protection.',
  },
  {
    index: 3,
    code: '04',
    componentKey: 'inverter',
    title: 'Inverter converts DC to AC power',
    shortLabel: 'Inverter',
    explanation:
      'The smart hybrid inverter transforms DC electricity into pure sine-wave AC electricity synchronized precisely to your building grid.',
    technicalNote: 'Multi-MPPT optimization continually tracks the highest efficiency point.',
  },
  {
    index: 4,
    code: '05',
    componentKey: 'building',
    title: 'Usable power supplies the building',
    shortLabel: 'Building Load',
    explanation:
      'Your main switchboard directs solar AC electricity first to active appliances, lighting, HVAC, and commercial equipment.',
    technicalNote: 'Prioritizes self-consumption automatically without manual switching.',
  },
  {
    index: 5,
    code: '06',
    componentKey: 'battery-grid',
    title: 'Surplus flows to storage or the grid',
    shortLabel: 'Storage & Grid',
    explanation:
      'Excess electricity may charge an optional LFP battery for evening use or export to the utility grid, depending on system configuration and applicable grid regulations.',
    technicalNote: 'Configurable export limits and backup circuits aligned with local grid codes.',
  },
];

export const HERO_HOTSPOTS = [
  {
    id: 'panels' as const,
    title: 'Flush Monocrystalline Array',
    role: 'Photovoltaic Generation',
    description:
      'All-black N-type modules sit parallel to the architectural roofline, harvesting daylight into clean DC power with minimal visual intrusion.',
  },
  {
    id: 'inverter' as const,
    title: 'Hybrid Smart Inverter',
    role: 'DC-to-AC Conversion',
    description:
      'Synchronizes rooftop direct current into building-ready alternating current while monitoring real-time array output and consumption.',
  },
  {
    id: 'battery' as const,
    title: 'Modular LFP Battery Reserve',
    role: 'Evening Energy Storage',
    description:
      'Captures surplus midday solar production to power lighting, climate control, and essential backup circuits after sunset.',
  },
];
