import { CALCULATOR_CONFIG } from '../config/calculatorConfig';
import { SolarSavingsCalculator } from '../components/calculator/SolarSavingsCalculator';
import { usePageSeo } from '../hooks/usePageSeo';

export function CalculatorPage() {
  usePageSeo(
    'Solar Savings Calculator',
    'Estimate indicative rooftop solar system capacity, installation cost range, monthly savings, and payback timeline with transparent engineering assumptions.',
    '/calculator',
  );

  return (
    <div>
      <section className="surface-midnight border-b border-white/10 pt-20 pb-8 lg:pt-24">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <p className="font-mono-tech text-xs tracking-[0.18em] text-[#F0643B] uppercase">
            Indicative Solar Estimator
          </p>
          <h1 className="font-display mt-4 max-w-3xl text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-[#FFFFFF]">
            Calculate indicative solar performance for your property.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#D7DFE5]">
            Built on configurable utility tariffs, roof-area constraints, and solar irradiance
            profiles. Every assumption is disclosed below—never disguised behind black-box claims.
          </p>
        </div>
      </section>

      <SolarSavingsCalculator compactHeading />

      {/* Transparent Calculation Assumptions Table */}
      <section className="surface-porcelain py-16 lg:py-24">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs text-[#536373] uppercase">
              Methodology & Configurable Inputs
            </p>
            <h2 className="font-display mt-3 text-2xl font-semibold text-[#14263A] sm:text-3xl">
              How CITY SOLAR models indicative returns.
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="border border-[#14263A]/10 bg-[#FFFFFF] p-6">
              <p className="font-mono-tech text-xs text-[#536373]">Module & Performance</p>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#536373]/75">Reference module</dt>
                  <dd className="font-mono-tech font-medium">
                    {CALCULATOR_CONFIG.panelWattageW} Wp
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#536373]/75">Performance ratio</dt>
                  <dd className="font-mono-tech font-medium">
                    {Math.round(CALCULATOR_CONFIG.systemPerformanceRatio * 100)}%
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#536373]/75">Usable roof factor</dt>
                  <dd className="font-mono-tech font-medium">
                    {Math.round(CALCULATOR_CONFIG.roofUsableFactor * 100)}%
                  </dd>
                </div>
              </dl>
            </div>

            <div className="border border-[#14263A]/10 bg-[#FFFFFF] p-6">
              <p className="font-mono-tech text-xs text-[#536373]">Irradiance Profiles</p>
              <dl className="mt-4 space-y-2.5 text-sm">
                {CALCULATOR_CONFIG.regions.map((r) => (
                  <div key={r.key} className="flex justify-between gap-2">
                    <dt className="text-[#536373]/75">{r.label.replace(' (Benchmark)', '')}</dt>
                    <dd className="font-mono-tech font-medium">
                      {r.peakSunHoursPerDay} PSH/d
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="border border-[#14263A]/10 bg-[#FFFFFF] p-6">
              <p className="font-mono-tech text-xs text-[#536373]">Incentives & Policy</p>
              <p className="mt-4 text-sm leading-relaxed text-[#536373]/80">
                {CALCULATOR_CONFIG.incentiveNote}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
