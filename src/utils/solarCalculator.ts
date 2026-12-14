import {
  CALCULATOR_CONFIG,
  type CalculatorConfig,
  type PropertySector,
} from '../config/calculatorConfig';

export type UsageInputMode = 'bill' | 'kwh';
export type ShadingLevel = 'minimal' | 'moderate' | 'significant';

export interface SolarCalculatorInput {
  sector: PropertySector;
  usageMode: UsageInputMode;
  monthlyBill: number;
  monthlyKwh: number;
  locationQuery: string;
  roofAreaSqm: number;
  shading: ShadingLevel;
  includeBattery: boolean;
}

export interface SolarCalculatorResult {
  isValid: boolean;
  validationErrors: string[];
  indicativeCapacityKw: number;
  estimatedPanelCount: number;
  roofConstrained: boolean;
  maxRoofCapacityKw: number;
  estimatedAnnualGenerationKwh: number;
  estimatedAnnualConsumptionKwh: number;
  estimatedOffsetPercent: number;
  estimatedCostLow: number;
  estimatedCostHigh: number;
  estimatedCostMid: number;
  estimatedMonthlySavings: number;
  estimatedAnnualSavings: number;
  estimatedPaybackYearsLow: number;
  estimatedPaybackYearsHigh: number;
  estimatedAnnualCo2Tonnes: number;
  locationMatched: boolean;
  locationProfileLabel: string;
  assumptionsUsed: {
    tariffPerKwh: number;
    peakSunHoursPerDay: number;
    shadingFactor: number;
    selfConsumptionRatio: number;
  };
}

const SHADING_FACTORS: Record<ShadingLevel, number> = {
  minimal: 1.0,
  moderate: 0.88,
  significant: 0.74,
};

export function matchRegionalProfile(
  locationQuery: string,
  config: CalculatorConfig = CALCULATOR_CONFIG,
) {
  const normalized = locationQuery.trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  for (const region of config.regions) {
    const matchesCity = region.cityKeywords.some((city) =>
      normalized.includes(city),
    );
    const matchesPostal = region.postalPrefixes.some((prefix) =>
      normalized.startsWith(prefix.toLowerCase()),
    );
    if (matchesCity || matchesPostal) {
      return region;
    }
  }
  return null;
}

export function calculateSolarEstimate(
  input: SolarCalculatorInput,
  config: CalculatorConfig = CALCULATOR_CONFIG,
): SolarCalculatorResult {
  const errors: string[] = [];
  const sectorCfg = config.sectors[input.sector];

  if (input.usageMode === 'bill' && (!Number.isFinite(input.monthlyBill) || input.monthlyBill <= 0)) {
    errors.push('Enter a valid monthly electricity bill greater than zero.');
  }
  if (input.usageMode === 'kwh' && (!Number.isFinite(input.monthlyKwh) || input.monthlyKwh <= 0)) {
    errors.push('Enter a valid monthly electricity consumption (kWh) greater than zero.');
  }
  if (!Number.isFinite(input.roofAreaSqm) || input.roofAreaSqm < 10) {
    errors.push('Enter an approximate usable roof area of at least 10 m².');
  }

  const matchedRegion = matchRegionalProfile(input.locationQuery, config);
  const peakSunHoursPerDay = matchedRegion
    ? matchedRegion.peakSunHoursPerDay
    : config.defaultPeakSunHours;
  const tariffPerKwh = Number(
    (
      sectorCfg.defaultTariffPerKwh *
      (matchedRegion ? matchedRegion.tariffMultiplier : 1)
    ).toFixed(3),
  );
  const shadingFactor = SHADING_FACTORS[input.shading] ?? 1.0;

  if (errors.length > 0) {
    return {
      isValid: false,
      validationErrors: errors,
      indicativeCapacityKw: 0,
      estimatedPanelCount: 0,
      roofConstrained: false,
      maxRoofCapacityKw: 0,
      estimatedAnnualGenerationKwh: 0,
      estimatedAnnualConsumptionKwh: 0,
      estimatedOffsetPercent: 0,
      estimatedCostLow: 0,
      estimatedCostHigh: 0,
      estimatedCostMid: 0,
      estimatedMonthlySavings: 0,
      estimatedAnnualSavings: 0,
      estimatedPaybackYearsLow: 0,
      estimatedPaybackYearsHigh: 0,
      estimatedAnnualCo2Tonnes: 0,
      locationMatched: Boolean(matchedRegion),
      locationProfileLabel: matchedRegion
        ? matchedRegion.label
        : 'Baseline reference irradiance (site assessment required)',
      assumptionsUsed: {
        tariffPerKwh,
        peakSunHoursPerDay,
        shadingFactor,
        selfConsumptionRatio: sectorCfg.selfConsumptionRatio,
      },
    };
  }

  const monthlyConsumptionKwh =
    input.usageMode === 'kwh'
      ? input.monthlyKwh
      : input.monthlyBill / tariffPerKwh;
  const estimatedAnnualConsumptionKwh = monthlyConsumptionKwh * 12;

  // Annual yield per installed kW
  const annualYieldPerKw =
    peakSunHoursPerDay * 365 * config.systemPerformanceRatio * shadingFactor;

  // Target sizing aims to offset ~85% of annual demand cleanly
  const targetOffsetDemandKwh = estimatedAnnualConsumptionKwh * 0.85;
  const demandBasedKw = targetOffsetDemandKwh / annualYieldPerKw;

  // Roof-space capacity limit
  const usableRoofSqm = input.roofAreaSqm * config.roofUsableFactor;
  const maxPanelsByRoof = Math.max(
    1,
    Math.floor(usableRoofSqm / config.panelFootprintSqm),
  );
  const maxRoofCapacityKw = (maxPanelsByRoof * config.panelWattageW) / 1000;

  const rawCapacityKw = Math.min(demandBasedKw, maxRoofCapacityKw);
  const clampedCapacityKw = Math.max(
    Math.min(sectorCfg.minSystemKw, maxRoofCapacityKw),
    Math.min(rawCapacityKw, sectorCfg.maxSystemKw),
  );

  // Snap to discrete panel increments
  const estimatedPanelCount = Math.max(
    2,
    Math.round((clampedCapacityKw * 1000) / config.panelWattageW),
  );
  const indicativeCapacityKw = Number(
    ((estimatedPanelCount * config.panelWattageW) / 1000).toFixed(2),
  );
  const roofConstrained = demandBasedKw > maxRoofCapacityKw;

  const estimatedAnnualGenerationKwh = Math.round(
    indicativeCapacityKw * annualYieldPerKw,
  );
  const estimatedOffsetPercent = Math.min(
    100,
    Math.round(
      (estimatedAnnualGenerationKwh / Math.max(1, estimatedAnnualConsumptionKwh)) *
        100,
    ),
  );

  // Optional battery increases self-consumption ratio and adds indicative storage cost
  const effectiveSelfConsumption = Math.min(
    0.94,
    sectorCfg.selfConsumptionRatio + (input.includeBattery ? 0.24 : 0),
  );
  const batteryCostLow = input.includeBattery
    ? input.sector === 'residential'
      ? 8500
      : input.sector === 'commercial'
        ? 26000
        : 95000
    : 0;
  const batteryCostHigh = input.includeBattery
    ? input.sector === 'residential'
      ? 12500
      : input.sector === 'commercial'
        ? 38000
        : 145000
    : 0;

  const discountFactor = 1 - config.incentiveDiscountRatio;
  const estimatedCostLow = Math.round(
    (indicativeCapacityKw * sectorCfg.installedCostPerKwLow + batteryCostLow) *
      discountFactor,
  );
  const estimatedCostHigh = Math.round(
    (indicativeCapacityKw * sectorCfg.installedCostPerKwHigh + batteryCostHigh) *
      discountFactor,
  );
  const estimatedCostMid = Math.round((estimatedCostLow + estimatedCostHigh) / 2);

  // Savings split between direct self-consumption and grid export
  const selfConsumedKwh = estimatedAnnualGenerationKwh * effectiveSelfConsumption;
  const exportedKwh = estimatedAnnualGenerationKwh * (1 - effectiveSelfConsumption);
  const grossAnnualSavings =
    selfConsumedKwh * tariffPerKwh +
    exportedKwh * tariffPerKwh * sectorCfg.exportTariffRatio;
  const annualMaintenance =
    indicativeCapacityKw * sectorCfg.annualMaintenancePerKw;
  const estimatedAnnualSavings = Math.max(
    0,
    Math.round(grossAnnualSavings - annualMaintenance),
  );
  const estimatedMonthlySavings = Math.round(estimatedAnnualSavings / 12);

  const safeSavings = Math.max(1, estimatedAnnualSavings);
  const estimatedPaybackYearsLow = Number(
    (estimatedCostLow / safeSavings).toFixed(1),
  );
  const estimatedPaybackYearsHigh = Number(
    (estimatedCostHigh / safeSavings).toFixed(1),
  );

  const estimatedAnnualCo2Tonnes = Number(
    ((estimatedAnnualGenerationKwh * config.gridEmissionFactorKgPerKwh) / 1000).toFixed(
      1,
    ),
  );

  return {
    isValid: true,
    validationErrors: [],
    indicativeCapacityKw,
    estimatedPanelCount,
    roofConstrained,
    maxRoofCapacityKw: Number(maxRoofCapacityKw.toFixed(1)),
    estimatedAnnualGenerationKwh,
    estimatedAnnualConsumptionKwh: Math.round(estimatedAnnualConsumptionKwh),
    estimatedOffsetPercent,
    estimatedCostLow,
    estimatedCostHigh,
    estimatedCostMid,
    estimatedMonthlySavings,
    estimatedAnnualSavings,
    estimatedPaybackYearsLow,
    estimatedPaybackYearsHigh,
    estimatedAnnualCo2Tonnes,
    locationMatched: Boolean(matchedRegion),
    locationProfileLabel: matchedRegion
      ? matchedRegion.label
      : 'Baseline reference irradiance (site assessment required)',
    assumptionsUsed: {
      tariffPerKwh,
      peakSunHoursPerDay,
      shadingFactor,
      selfConsumptionRatio: Number(effectiveSelfConsumption.toFixed(2)),
    },
  };
}

export function formatCurrency(amount: number, symbol = CALCULATOR_CONFIG.currencySymbol): string {
  return `${symbol}${Math.round(amount).toLocaleString('en-US')}`;
}
