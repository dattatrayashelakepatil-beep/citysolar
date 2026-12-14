import { COMPANY_CONFIG } from '../../config/company';

export function TrustCredibilitySection() {
  return (
    <section
      id="credibility"
      aria-label="CITY SOLAR credibility metrics"
      className="surface-porcelain border-b border-[#D7DFE5]"
    >
      <div className="mx-auto max-w-[1360px] px-6 py-16 lg:px-10 lg:py-20">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3 border-b border-[#D7DFE5] pb-4">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#536373]">
            Operating record
          </p>
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F0643B]">
            Awaiting verified publication
          </p>
        </div>
        <div className="grid grid-cols-1 divide-y divide-[#D7DFE5] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {COMPANY_CONFIG.trustMetrics.map((metric, index) => (
            <div
              key={metric.id}
              className="py-6 sm:px-6 lg:py-2 lg:first:pl-0 lg:last:pr-0"
            >
              <div className="flex items-baseline gap-2">
                {metric.isPlaceholder ? (
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#536373]">
                    {String(index + 1).padStart(2, '0')} / Pending
                  </span>
                ) : (
                  <>
                    <span className="font-display tabular-nums-strict text-4xl font-medium tracking-tight text-[#14263A] lg:text-5xl">
                      {metric.value}
                    </span>
                    {metric.unit && (
                      <span className="font-mono-tech text-xs text-[#F0643B] uppercase">
                        {metric.unit}
                      </span>
                    )}
                  </>
                )}
              </div>
              <p className="mt-3 text-sm font-semibold text-[#14263A]">
                {metric.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#536373]">
                {metric.note}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-8 border-t border-[#D7DFE5] pt-4 font-mono-tech text-[11px] text-[#536373]">
          Operational totals remain unpopulated until verified CITY SOLAR commissioning records are confirmed for publication.
        </p>
      </div>
    </section>
  );
}
