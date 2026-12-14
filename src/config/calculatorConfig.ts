export type PropertySector = 'residential' | 'commercial' | 'industrial';

export interface SectorPricingConfig {
  label: string;
  defaultTariffPerKwh: number;
  installedCostPerKwLow: number;
  installedCostPerKwHigh: number;
  selfConsumptionRatio: number;
  exportTariffRatio: number;
  minSystemKw: number;
  maxSystemKw: number;
  annualMaintenancePerKw: number;
  defaultMonthlyBill: number;
  defaultMonthlyKwh: number;
  defaultRoofAreaSqm: number;
}

export interface RegionalIrradianceProfile {
  key: string;
  label: string;
  postalPrefixes: string[];
  cityKeywords: string[];
  peakSunHoursPerDay: number;
  tariffMultiplier: number;
  notes: string;
}

export interface CalculatorConfig {
  currencySymbol: string;
  currencyCode: string;
  panelWattageW: number;
  panelFootprintSqm: number;
  roofUsableFactor: number;
  systemPerformanceRatio: number;
  gridEmissionFactorKgPerKwh: number;
  annualDegradationRate: number;
  incentiveDiscountRatio: number;
  incentiveNote: string;
  disclaimer: string;
  sectors: Record<PropertySector, SectorPricingConfig>;
  regions: RegionalIrradianceProfile[];
  defaultPeakSunHours: number;
}

/**
 * Configurable engineering and tariff assumptions for the CITY SOLAR savings estimator.
 * Update tariffs, regional solar yields, equipment costs, and local incentives
 * to align with confirmed regional utility schedules.
 */
export const CALCULATOR_CONFIG: CalculatorConfig = {
  currencySymbol: '$',
  currencyCode: 'USD',
  panelWattageW: 450,
  panelFootprintSqm: 2.05,
  roofUsableFactor: 0.72,
  systemPerformanceRatio: 0.81,
  gridEmissionFactorKgPerKwh: 0.38,
  annualDegradationRate: 0.0045,
  incentiveDiscountRatio: 0,
  incentiveNote:
    'Local rebates, tax credits, or feed-in incentives are excluded by default until confirmed for your jurisdiction.',
  disclaimer:
    'These calculations are indicative. Actual performance and savings depend on electricity tariffs, roof conditions, shading, system configuration and applicable regulations.',
  defaultPeakSunHours: 4.4,
  sectors: {
    residential: {
      label: 'Residential',
      defaultTariffPerKwh: 0.24,
      installedCostPerKwLow: 2100,
      installedCostPerKwHigh: 2850,
      selfConsumptionRatio: 0.52,
      exportTariffRatio: 0.35,
      minSystemKw: 3,
      maxSystemKw: 20,
      annualMaintenancePerKw: 18,
      defaultMonthlyBill: 220,
      defaultMonthlyKwh: 920,
      defaultRoofAreaSqm: 55,
    },
    commercial: {
      label: 'Commercial',
      defaultTariffPerKwh: 0.21,
      installedCostPerKwLow: 1550,
      installedCostPerKwHigh: 2150,
      selfConsumptionRatio: 0.74,
      exportTariffRatio: 0.28,
      minSystemKw: 15,
      maxSystemKw: 250,
      annualMaintenancePerKw: 15,
      defaultMonthlyBill: 2400,
      defaultMonthlyKwh: 11400,
      defaultRoofAreaSqm: 420,
    },
    industrial: {
      label: 'Industrial',
      defaultTariffPerKwh: 0.16,
      installedCostPerKwLow: 1180,
      installedCostPerKwHigh: 1650,
      selfConsumptionRatio: 0.86,
      exportTariffRatio: 0.22,
      minSystemKw: 100,
      maxSystemKw: 2500,
      annualMaintenancePerKw: 12,
      defaultMonthlyBill: 14500,
      defaultMonthlyKwh: 90600,
      defaultRoofAreaSqm: 2600,
    },
  },
  regions: [
    {
      key: 'high-irradiance',
      label: 'High-Irradiance Belt (Benchmark)',
      postalPrefixes: ['85', '86', '89', '92', '93'],
      cityKeywords: ['phoenix', 'tucson', 'las vegas', 'san diego', 'perth', 'dubai', 'albuquerque'],
      peakSunHoursPerDay: 5.7,
      tariffMultiplier: 1.05,
      notes: 'High solar resource benchmark profile',
    },
    {
      key: 'temperate-coastal',
      label: 'Temperate Coastal (Benchmark)',
      postalPrefixes: ['90', '91', '94', '20', '30', '78'],
      cityKeywords: ['los angeles', 'san francisco', 'sydney', 'melbourne', 'austin', 'miami', 'lisbon', 'madrid'],
      peakSunHoursPerDay: 4.8,
      tariffMultiplier: 1.12,
      notes: 'Moderate-to-high coastal solar yield benchmark',
    },
    {
      key: 'northern-temperate',
      label: 'Northern / Mild Climate (Benchmark)',
      postalPrefixes: ['10', '02', '60', '98', 'SW', 'EC', 'M1'],
      cityKeywords: ['new york', 'boston', 'chicago', 'seattle', 'london', 'berlin', 'amsterdam', 'toronto', 'copenhagen'],
      peakSunHoursPerDay: 3.6,
      tariffMultiplier: 1.18,
      notes: 'Cooler seasonal irradiance benchmark',
    },
  ],
};
