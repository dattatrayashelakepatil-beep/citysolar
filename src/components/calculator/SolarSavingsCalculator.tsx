import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import {
  CALCULATOR_CONFIG,
  type PropertySector,
} from '../../config/calculatorConfig';
import {
  calculateSolarEstimate,
  formatCurrency,
  type ShadingLevel,
  type SolarCalculatorInput,
  type UsageInputMode,
} from '../../utils/solarCalculator';

interface SolarSavingsCalculatorProps {
  compactHeading?: boolean;
}

const STEPS = [
  { id: 1, title: 'Property Type' },
  { id: 2, title: 'Electricity Usage' },
  { id: 3, title: 'Location' },
  { id: 4, title: 'Roof & Storage' },
] as const;

export function SolarSavingsCalculator({
  compactHeading = false,
}: SolarSavingsCalculatorProps) {
  const navigate = useNavigate();
  const [step, setStep] = useState<number>(1);
  const [input, setInput] = useState<SolarCalculatorInput>({
    sector: 'residential',
    usageMode: 'bill',
    monthlyBill: CALCULATOR_CONFIG.sectors.residential.defaultMonthlyBill,
    monthlyKwh: CALCULATOR_CONFIG.sectors.residential.defaultMonthlyKwh,
    locationQuery: '',
    roofAreaSqm: CALCULATOR_CONFIG.sectors.residential.defaultRoofAreaSqm,
    shading: 'minimal',
    includeBattery: false,
  });

  const result = useMemo(() => calculateSolarEstimate(input), [input]);

  const handleSectorSelect = (sector: PropertySector) => {
    const defaults = CALCULATOR_CONFIG.sectors[sector];
    setInput((prev) => ({
      ...prev,
      sector,
      monthlyBill: defaults.defaultMonthlyBill,
      monthlyKwh: defaults.defaultMonthlyKwh,
      roofAreaSqm: defaults.defaultRoofAreaSqm,
    }));
  };

  const handleProceedToProposal = () => {
    const summary = [
      `Sector: ${CALCULATOR_CONFIG.sectors[input.sector].label}`,
      `Location entered: ${input.locationQuery.trim() || 'Not specified'}`,
      `Indicative capacity: ${result.indicativeCapacityKw} kW (${result.estimatedPanelCount} panels)`,
      `Estimated cost range: ${formatCurrency(result.estimatedCostLow)} – ${formatCurrency(result.estimatedCostHigh)}`,
      `Estimated annual savings: ${formatCurrency(result.estimatedAnnualSavings)}/yr`,
      `Battery included: ${input.includeBattery ? 'Yes' : 'No'}`,
    ].join(' | ');

    navigate('/contact', {
      state: {
        propertyType: input.sector,
        city: input.locationQuery.trim(),
        preferredService: `${CALCULATOR_CONFIG.sectors[input.sector].label} Solar Proposal`,
        calculatorSummary: summary,
      },
    });
  };

  return (
    <section
      id="calculator"
      aria-labelledby="calculator-heading"
      className="surface-obsidian py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        {!compactHeading && (
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs tracking-[0.16em] text-[#E9A943] uppercase">
              06. Savings Estimator
            </p>
            <h2
              id="calculator-heading"
              className="font-display mt-3 text-[clamp(2rem,3.6vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#FFFFFF]"
            >
              Solar savings calculator.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#A6ACA7] sm:text-base">
              Model indicative system sizing, investment range, and payback directly from
              your property profile—no registration required before viewing results.
            </p>
          </div>
        )}

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: 4-Step Interactive Input Panel */}
          <div className="flex flex-col justify-between border border-white/12 bg-[#141917] p-6 sm:p-8 lg:col-span-7">
            <div>
              {/* Step Progress Bar */}
              <div className="border-b border-white/10 pb-6">
                <div className="flex items-center justify-between gap-2">
                  {STEPS.map((s) => {
                    const active = step === s.id;
                    const completed = step > s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setStep(s.id)}
                        aria-current={active ? 'step' : undefined}
                        className={`flex flex-1 flex-col items-start border-t-2 pt-3 text-left transition-colors ${
                          active
                            ? 'border-[#E9A943] text-[#FFFFFF]'
                            : completed
                              ? 'border-[#829186] text-[#F5F4EF]/85'
                              : 'border-white/15 text-[#829186]'
                        }`}
                      >
                        <span className="font-mono-tech text-[11px]">
                          0{s.id}
                        </span>
                        <span className="mt-1 hidden text-xs font-medium sm:inline">
                          {s.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step Content */}
              <div className="mt-8 min-h-[250px]">
                {step === 1 && (
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#FFFFFF]">
                      Step 1 — Select property type
                    </h3>
                    <p className="mt-2 text-sm text-[#A6ACA7]">
                      System architecture, tariff assumptions, and daytime load curves vary by sector.
                    </p>
                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                      {(['residential', 'commercial', 'industrial'] as PropertySector[]).map(
                        (sectorKey) => {
                          const cfg = CALCULATOR_CONFIG.sectors[sectorKey];
                          const active = input.sector === sectorKey;
                          return (
                            <button
                              key={sectorKey}
                              type="button"
                              onClick={() => handleSectorSelect(sectorKey)}
                              aria-pressed={active}
                              className={`flex flex-col justify-between border p-5 text-left transition-colors ${
                                active
                                  ? 'border-[#E9A943] bg-[#E9A943]/12 text-[#FFFFFF]'
                                  : 'border-white/15 bg-[#101412] text-[#A6ACA7] hover:border-white/35 hover:text-[#F5F4EF]'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-display text-base font-semibold">
                                  {cfg.label}
                                </span>
                                {active && (
                                  <Check className="h-4 w-4 text-[#E9A943]" aria-hidden="true" />
                                )}
                              </div>
                              <p className="mt-3 font-mono-tech text-[11px] text-[#829186]">
                                Typical {cfg.minSystemKw}–{cfg.maxSystemKw} kW
                              </p>
                            </button>
                          );
                        },
                      )}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#FFFFFF]">
                      Step 2 — Electricity usage
                    </h3>
                    <p className="mt-2 text-sm text-[#A6ACA7]">
                      Choose whether to enter your typical monthly electricity bill or metered monthly consumption in kWh.
                    </p>

                    <div className="mt-5 inline-flex border border-white/15 bg-[#101412] p-1">
                      {(
                        [
                          { id: 'bill', label: 'Monthly Bill ($)' },
                          { id: 'kwh', label: 'Monthly Consumption (kWh)' },
                        ] as { id: UsageInputMode; label: string }[]
                      ).map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() =>
                            setInput((prev) => ({ ...prev, usageMode: mode.id }))
                          }
                          aria-pressed={input.usageMode === mode.id}
                          className={`min-h-[38px] px-4 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                            input.usageMode === mode.id
                              ? 'bg-[#E9A943] text-[#101412]'
                              : 'text-[#A6ACA7] hover:text-[#F5F4EF]'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>

                    {input.usageMode === 'bill' ? (
                      <div className="mt-6">
                        <label
                          htmlFor="calc-monthly-bill"
                          className="block font-mono-tech text-xs text-[#F5F4EF]"
                        >
                          Average monthly electricity bill ({CALCULATOR_CONFIG.currencyCode})
                        </label>
                        <div className="mt-2 flex items-center gap-4">
                          <input
                            id="calc-monthly-bill"
                            type="number"
                            min={10}
                            step={10}
                            value={input.monthlyBill || ''}
                            onChange={(e) =>
                              setInput((prev) => ({
                                ...prev,
                                monthlyBill: Number(e.target.value),
                              }))
                            }
                            className="w-full max-w-xs border border-white/20 bg-[#101412] px-4 py-3 font-mono-tech text-lg text-[#FFFFFF] focus:border-[#E9A943] focus:outline-none"
                          />
                          <span className="font-mono-tech text-xs text-[#829186]">
                            Assumed tariff {CALCULATOR_CONFIG.currencySymbol}
                            {result.assumptionsUsed.tariffPerKwh}/kWh
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-6">
                        <label
                          htmlFor="calc-monthly-kwh"
                          className="block font-mono-tech text-xs text-[#F5F4EF]"
                        >
                          Average monthly electricity consumption (kWh)
                        </label>
                        <div className="mt-2 flex items-center gap-4">
                          <input
                            id="calc-monthly-kwh"
                            type="number"
                            min={50}
                            step={50}
                            value={input.monthlyKwh || ''}
                            onChange={(e) =>
                              setInput((prev) => ({
                                ...prev,
                                monthlyKwh: Number(e.target.value),
                              }))
                            }
                            className="w-full max-w-xs border border-white/20 bg-[#101412] px-4 py-3 font-mono-tech text-lg text-[#FFFFFF] focus:border-[#E9A943] focus:outline-none"
                          />
                          <span className="font-mono-tech text-xs text-[#829186]">
                            kWh / month
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#FFFFFF]">
                      Step 3 — Property location
                    </h3>
                    <p className="mt-2 text-sm text-[#A6ACA7]">
                      Enter your city or postal code to match configured irradiance benchmarks. Unlisted locations default transparently to baseline assumptions.
                    </p>

                    <div className="mt-6">
                      <label
                        htmlFor="calc-location"
                        className="block font-mono-tech text-xs text-[#F5F4EF]"
                      >
                        City or postal code
                      </label>
                      <input
                        id="calc-location"
                        type="text"
                        placeholder="e.g. San Diego, London, Sydney, or postal prefix"
                        value={input.locationQuery}
                        onChange={(e) =>
                          setInput((prev) => ({
                            ...prev,
                            locationQuery: e.target.value,
                          }))
                        }
                        className="mt-2 w-full max-w-md border border-white/20 bg-[#101412] px-4 py-3 text-sm text-[#FFFFFF] placeholder:text-[#829186] focus:border-[#E9A943] focus:outline-none"
                      />
                      <p className="mt-3 font-mono-tech text-xs text-[#829186]">
                        Active solar profile: <span className="text-[#F5F4EF]">{result.locationProfileLabel}</span> (
                        {result.assumptionsUsed.peakSunHoursPerDay} peak sun hrs/day)
                      </p>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#FFFFFF]">
                      Step 4 — Roof space & storage preference
                    </h3>
                    <p className="mt-2 text-sm text-[#A6ACA7]">
                      Approximate usable roof area helps verify whether available space limits array capacity.
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="calc-roof-area"
                          className="block font-mono-tech text-xs text-[#F5F4EF]"
                        >
                          Approximate roof area (m²)
                        </label>
                        <input
                          id="calc-roof-area"
                          type="number"
                          min={10}
                          step={5}
                          value={input.roofAreaSqm || ''}
                          onChange={(e) =>
                            setInput((prev) => ({
                              ...prev,
                              roofAreaSqm: Number(e.target.value),
                            }))
                          }
                          className="mt-2 w-full border border-white/20 bg-[#101412] px-4 py-3 font-mono-tech text-base text-[#FFFFFF] focus:border-[#E9A943] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="calc-shading"
                          className="block font-mono-tech text-xs text-[#F5F4EF]"
                        >
                          Daytime roof shading
                        </label>
                        <select
                          id="calc-shading"
                          value={input.shading}
                          onChange={(e) =>
                            setInput((prev) => ({
                              ...prev,
                              shading: e.target.value as ShadingLevel,
                            }))
                          }
                          className="mt-2 w-full border border-white/20 bg-[#101412] px-4 py-3 text-sm text-[#FFFFFF] focus:border-[#E9A943] focus:outline-none"
                        >
                          <option value="minimal">Minimal / unobstructed</option>
                          <option value="moderate">Moderate partial shading</option>
                          <option value="significant">Significant tree or building shade</option>
                        </select>
                      </div>
                    </div>

                    <div className="mt-6 border border-white/12 bg-[#101412] p-4">
                      <label className="flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={input.includeBattery}
                          onChange={(e) =>
                            setInput((prev) => ({
                              ...prev,
                              includeBattery: e.target.checked,
                            }))
                          }
                          className="mt-1 h-4 w-4 accent-[#E9A943]"
                        />
                        <span>
                          <span className="block text-sm font-medium text-[#FFFFFF]">
                            Include modular LFP battery storage
                          </span>
                          <span className="mt-0.5 block text-xs text-[#A6ACA7]">
                            Increases evening self-consumption and adds indicative backup storage investment.
                          </span>
                        </span>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Step Navigation Footer */}
            <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-6">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="inline-flex min-h-[44px] items-center gap-2 border border-white/20 px-4 py-2 text-xs font-medium text-[#F5F4EF] transition-colors hover:border-white/45 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Previous
              </button>

              <span className="font-mono-tech text-xs text-[#829186]">
                Step 0{step} of 04
              </span>

              {step < 4 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(4, s + 1))}
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#E9A943] px-5 py-2 text-xs font-semibold text-[#101412] transition-colors hover:bg-[#f0b95d]"
                >
                  Continue
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    handleSectorSelect('residential');
                    setInput((prev) => ({
                      ...prev,
                      locationQuery: '',
                      shading: 'minimal',
                      includeBattery: false,
                    }));
                    setStep(1);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 border border-white/20 px-4 py-2 text-xs font-medium text-[#A6ACA7] transition-colors hover:border-white/50 hover:text-[#FFFFFF]"
                >
                  Reset Inputs
                </button>
              )}
            </div>
          </div>

          {/* Right: Live Indicative Results Dashboard */}
          <div
            className="flex flex-col justify-between border border-white/15 bg-[#101412] p-6 sm:p-8 lg:col-span-5"
            aria-live="polite"
            data-testid="calculator-results"
          >
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="font-mono-tech text-xs text-[#E9A943] uppercase">
                  Indicative Estimate
                </span>
                <span className="font-mono-tech text-xs text-[#829186]">
                  {CALCULATOR_CONFIG.sectors[input.sector].label}
                </span>
              </div>

              {!result.isValid ? (
                <div className="mt-6 border border-[#E9A943]/40 bg-[#E9A943]/10 p-4 text-sm text-[#F5F4EF]">
                  <p className="font-medium">Adjust inputs to calculate an estimate:</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[#F5F4EF]/85">
                    {result.validationErrors.map((err) => (
                      <li key={err}>{err}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <>
                  <div className="mt-6 grid grid-cols-2 gap-6 border-b border-white/10 pb-6">
                    <div>
                      <p className="font-mono-tech text-[11px] text-[#829186]">
                        Indicative Capacity
                      </p>
                      <p className="font-display tabular-nums-strict mt-1.5 text-3xl font-semibold text-[#FFFFFF]">
                        {result.indicativeCapacityKw} kW
                      </p>
                      <p className="mt-1 font-mono-tech text-[11px] text-[#A6ACA7]">
                        ~{result.estimatedPanelCount} panels · {result.estimatedOffsetPercent}% load offset
                      </p>
                    </div>
                    <div>
                      <p className="font-mono-tech text-[11px] text-[#829186]">
                        Est. Payback Period
                      </p>
                      <p className="font-display tabular-nums-strict mt-1.5 text-3xl font-semibold text-[#E9A943]">
                        {result.estimatedPaybackYearsLow}–{result.estimatedPaybackYearsHigh} yrs
                      </p>
                      <p className="mt-1 font-mono-tech text-[11px] text-[#A6ACA7]">
                        ~{result.estimatedAnnualCo2Tonnes} t CO₂/yr avoided
                      </p>
                    </div>
                  </div>

                  <dl className="mt-5 divide-y divide-white/10 text-sm">
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-[#A6ACA7]">Estimated Installation Cost</dt>
                      <dd className="font-mono-tech font-medium text-[#FFFFFF]">
                        {formatCurrency(result.estimatedCostLow)} –{' '}
                        {formatCurrency(result.estimatedCostHigh)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-[#A6ACA7]">Estimated Monthly Savings</dt>
                      <dd className="font-mono-tech font-medium text-[#E9A943]">
                        {formatCurrency(result.estimatedMonthlySavings)} / mo
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-[#A6ACA7]">Estimated Annual Savings</dt>
                      <dd className="font-mono-tech font-medium text-[#FFFFFF]">
                        {formatCurrency(result.estimatedAnnualSavings)} / yr
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <dt className="text-[#A6ACA7]">Estimated Annual Yield</dt>
                      <dd className="font-mono-tech text-[#F5F4EF]">
                        {result.estimatedAnnualGenerationKwh.toLocaleString('en-US')} kWh
                      </dd>
                    </div>
                  </dl>

                  {result.roofConstrained && (
                    <p className="mt-4 border border-white/15 bg-[#19201d] px-3.5 py-2.5 text-xs text-[#F5F4EF]/85">
                      System size is capped by the entered roof area ({input.roofAreaSqm} m²).
                      Higher-wattage modules or secondary roof planes can be evaluated during a site visit.
                    </p>
                  )}

                  {!result.locationMatched && (
                    <p className="mt-3 text-xs text-[#A6ACA7]">
                      Location-specific utility data was not matched; baseline irradiance ({result.assumptionsUsed.peakSunHoursPerDay} PSH/day) is applied. Request a site assessment for exact regional modelling.
                    </p>
                  )}
                </>
              )}
            </div>

            <div className="mt-6 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={handleProceedToProposal}
                disabled={!result.isValid}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#E9A943] px-5 py-3 text-sm font-semibold text-[#101412] transition-colors hover:bg-[#f0b95d] disabled:opacity-40"
              >
                Get My Solar Proposal
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <p className="mt-4 text-[11px] leading-relaxed text-[#829186]">
                {CALCULATOR_CONFIG.disclaimer}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
