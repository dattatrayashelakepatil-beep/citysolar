import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSolarEstimate,
  matchRegionalProfile,
  type SolarCalculatorInput,
} from './solarCalculator';

const baseResidential: SolarCalculatorInput = {
  sector: 'residential',
  usageMode: 'bill',
  monthlyBill: 240,
  monthlyKwh: 1000,
  locationQuery: 'San Diego',
  roofAreaSqm: 70,
  shading: 'minimal',
  includeBattery: false,
};

test('matches known regional irradiance profile by city or postal prefix', () => {
  const sanDiego = matchRegionalProfile('San Diego');
  assert.ok(sanDiego);
  assert.equal(sanDiego.key, 'high-irradiance');

  const london = matchRegionalProfile('SW1A 1AA');
  assert.ok(london);
  assert.equal(london.key, 'northern-temperate');

  const unknown = matchRegionalProfile('Smalltown 00000');
  assert.equal(unknown, null);
});

test('calculates positive indicative residential savings and payback', () => {
  const result = calculateSolarEstimate(baseResidential);
  assert.equal(result.isValid, true);
  assert.equal(result.locationMatched, true);
  assert.ok(result.indicativeCapacityKw >= 3);
  assert.ok(result.estimatedAnnualSavings > 0);
  assert.ok(result.estimatedMonthlySavings > 0);
  assert.ok(result.estimatedCostHigh > result.estimatedCostLow);
  assert.ok(result.estimatedPaybackYearsHigh >= result.estimatedPaybackYearsLow);
});

test('caps system capacity when usable roof area is small', () => {
  const smallRoof = calculateSolarEstimate({
    ...baseResidential,
    monthlyBill: 650,
    roofAreaSqm: 18,
  });
  assert.equal(smallRoof.isValid, true);
  assert.equal(smallRoof.roofConstrained, true);
  assert.ok(smallRoof.indicativeCapacityKw <= smallRoof.maxRoofCapacityKw + 0.45);
});

test('supports monthly kWh input mode and battery storage option', () => {
  const withoutBattery = calculateSolarEstimate({
    ...baseResidential,
    usageMode: 'kwh',
    monthlyKwh: 1100,
    includeBattery: false,
  });
  const withBattery = calculateSolarEstimate({
    ...baseResidential,
    usageMode: 'kwh',
    monthlyKwh: 1100,
    includeBattery: true,
  });
  assert.ok(withBattery.estimatedCostLow > withoutBattery.estimatedCostLow);
  assert.ok(
    withBattery.assumptionsUsed.selfConsumptionRatio >
      withoutBattery.assumptionsUsed.selfConsumptionRatio,
  );
});

test('rejects invalid zero or negative usage and insufficient roof area', () => {
  const invalid = calculateSolarEstimate({
    ...baseResidential,
    monthlyBill: 0,
    roofAreaSqm: 4,
  });
  assert.equal(invalid.isValid, false);
  assert.equal(invalid.validationErrors.length, 2);
});

test('flags unknown locations as indicative baseline without inventing regional data', () => {
  const unknownLoc = calculateSolarEstimate({
    ...baseResidential,
    locationQuery: 'Unlisted Municipality',
  });
  assert.equal(unknownLoc.isValid, true);
  assert.equal(unknownLoc.locationMatched, false);
  assert.match(unknownLoc.locationProfileLabel, /site assessment required/i);
});
