import { COMPANY_CONFIG } from '../../config/company';

export function TrustCredibilitySection() {
  return (
    <section
      id="credibility"
      aria-label="CITY SOLAR credibility metrics"
      className="surface-ivory border-b border-[#101412]/10"
    >
      <div className="mx-auto max-w-[1360px] px-6 py-16 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 divide-y divide-[#101412]/12 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {COMPANY_CONFIG.trustMetrics.map((metric) => (
            <div
              key={metric.id}
              className="py-6 sm:px-6 lg:py-2 lg:first:pl-0 lg:last:pr-0"
            >
              <div className="flex items-baseline gap-2">
                <span className="font-display tabular-nums-strict text-4xl font-semibold tracking-tight text-[#101412] lg:text-5xl">
                  {metric.value}
                </span>
                {metric.unit && (
                  <span className="font-mono-tech text-xs text-[#829186]">
                    {metric.unit}
                  </span>
                )}
              </div>
              <p className="mt-3 text-sm font-medium text-[#101412]">
                {metric.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#252A27]/70">
                {metric.note}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-8 border-t border-[#101412]/8 pt-4 font-mono-tech text-[11px] text-[#252A27]/60">
          Operational totals remain unpopulated until verified CITY SOLAR commissioning records are confirmed for publication.
        </p>
      </div>
    </section>
  );
}
