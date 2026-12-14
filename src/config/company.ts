export interface TrustMetric {
  id: string;
  label: string;
  value: string;
  unit?: string;
  note: string;
  isPlaceholder: boolean;
}

export interface CompanyConfig {
  brandName: string;
  positioning: string;
  brandMessage: string;
  tagline: string;
  description: string;
  supportedSectors: {
    residential: boolean;
    commercial: boolean;
    industrial: boolean;
  };
  contact: {
    phone: string;
    email: string;
    address: string;
    businessHours: string;
    isPlaceholder: boolean;
  };
  social: {
    linkedin: string;
    instagram: string;
    youtube: string;
  };
  trustMetrics: TrustMetric[];
  certifications: {
    id: string;
    name: string;
    scope: string;
    status: string;
  }[];
  media: {
    heroVilla: string;
    residential: string;
    commercial: string;
    industrial: string;
    installationCraft: string;
    twilightCta: string;
  };
}

/**
 * Central CITY SOLAR company configuration.
 * Replace placeholder entries with verified company figures, legal contact details,
 * and active certification numbers prior to production launch.
 */
export const COMPANY_CONFIG: CompanyConfig = {
  brandName: 'CITY SOLAR',
  positioning: 'Architectural solar installation and modern energy solutions.',
  brandMessage: 'A new perspective on energy.',
  tagline: 'Power your world. Power your future.',
  description:
    'Smarter energy solutions, thoughtfully designed around your home and business.',
  supportedSectors: {
    residential: true,
    commercial: true,
    industrial: true,
  },
  contact: {
    phone: '[Official phone number — update in config]',
    email: 'enquiries@citysolar-example.com',
    address: '[Registered office street address, city, postal code]',
    businessHours: 'Monday – Friday, 08:30 – 17:30 (Local Time)',
    isPlaceholder: true,
  },
  social: {
    linkedin: 'https://www.linkedin.com',
    instagram: 'https://www.instagram.com',
    youtube: 'https://www.youtube.com',
  },
  trustMetrics: [
    {
      id: 'installations',
      label: 'Installations completed',
      value: '—',
      unit: 'Systems',
      note: 'Verified count configured prior to launch',
      isPlaceholder: true,
    },
    {
      id: 'capacity',
      label: 'Total installed capacity',
      value: '—',
      unit: 'MWp',
      note: 'Cumulative commissioned rooftop capacity',
      isPlaceholder: true,
    },
    {
      id: 'experience',
      label: 'Years of experience',
      value: '—',
      unit: 'Years',
      note: 'Verified engineering and installation history',
      isPlaceholder: true,
    },
    {
      id: 'locations',
      label: 'Service locations',
      value: '—',
      unit: 'Regions',
      note: 'Confirmed operational coverage territories',
      isPlaceholder: true,
    },
  ],
  certifications: [
    {
      id: 'electrical-licensing',
      name: 'Licensed Electrical & PV Installation',
      scope: 'Grid-tied solar PV and energy storage electrical compliance',
      status: 'Insert regional electrical contractor license ID',
    },
    {
      id: 'iec-standards',
      name: 'IEC 61215 / IEC 61730 Module Compliance',
      scope: 'Equipment specification restricted to certified photovoltaic hardware',
      status: 'Standard engineering requirement',
    },
    {
      id: 'structural-engineering',
      name: 'Structural Wind & Roof Load Sign-Off',
      scope: 'Site-specific racking and roof anchoring calculations',
      status: 'Included in commercial and industrial designs',
    },
    {
      id: 'ohs-safety',
      name: 'Working-at-Heights & Electrical Safety',
      scope: 'Site commissioning, isolation, and handover verification protocol',
      status: 'Insert company accreditation reference',
    },
  ],
  media: {
    heroVilla: '/src/assets/images/hero_architectural_villa_1797265930480.jpg',
    residential: '/src/assets/images/solution_residential_solar_1797265930336.jpg',
    commercial: '/src/assets/images/solution_commercial_solar_1797265930492.jpg',
    industrial: '/src/assets/images/solution_industrial_solar_1797265933149.jpg',
    installationCraft: '/src/assets/images/journey_installation_craft_1797265932620.jpg',
    twilightCta: '/src/assets/images/cta_twilight_architecture_1797265933493.jpg',
  },
};
