import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SOLAR_PRODUCTS, type ProductCategory } from '../data/products';
import { ProductShowcaseScene } from '../components/3d/ProductShowcaseScene';
import { usePageSeo } from '../hooks/usePageSeo';

export function TechnologyPage() {
  usePageSeo(
    'Solar Technology & Hardware',
    'Explore CITY SOLAR hardware architecture across monocrystalline solar panels, hybrid inverters, modular LFP battery storage, and energy monitoring systems.',
    '/technology',
  );

  const [activeCategory, setActiveCategory] = useState<ProductCategory>('panels');
  const activeProduct =
    SOLAR_PRODUCTS.find((p) => p.category === activeCategory) ?? SOLAR_PRODUCTS[0];

  return (
    <div>
      <section className="surface-midnight border-b border-white/10 py-20 lg:py-24">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <p className="font-mono-tech text-xs tracking-[0.18em] text-[#F0643B] uppercase">
            Solar Technology
          </p>
          <h1 className="font-display mt-4 max-w-3xl text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-[#FFFFFF]">
            Hardware chosen for longevity, efficiency, and architectural restraint.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#D7DFE5]">
            Every CITY SOLAR system pairs Tier-1 photovoltaic modules, smart conversion
            electronics, modular LFP storage, and transparent site telemetry. Inspect each
            hardware category below.
          </p>

          <div
            role="tablist"
            aria-label="Solar hardware categories"
            className="mt-10 flex flex-wrap gap-2"
          >
            {SOLAR_PRODUCTS.map((product) => {
              const selected = product.category === activeCategory;
              return (
                <button
                  key={product.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(product.category)}
                  className={`min-h-[44px] border px-5 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                    selected
                      ? 'border-[#F0643B] bg-[#F0643B] text-[#FFFFFF]'
                      : 'border-white/20 bg-[#0D1B2A] text-[#F5F3ED] hover:border-white/50'
                  }`}
                >
                  {product.categoryLabel}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Category Deep Dive */}
      <section className="surface-porcelain py-16 lg:py-24">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="grid grid-cols-1 overflow-hidden border border-[#14263A]/12 bg-[#FFFFFF] lg:grid-cols-12">
            <div className="min-h-[420px] lg:col-span-6">
              <ProductShowcaseScene
                category={activeProduct.category}
                theme={activeProduct.theme}
              />
            </div>

            <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-6 lg:p-12">
              <div>
                <p className="font-mono-tech text-xs text-[#536373]">
                  {activeProduct.categoryLabel}
                </p>
                <h2 className="font-display mt-2 text-3xl font-semibold text-[#14263A]">
                  {activeProduct.name}
                </h2>
                <p className="mt-3 text-sm font-medium text-[#536373]">
                  {activeProduct.tagline}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#536373]/80">
                  {activeProduct.summary}
                </p>

                <h3 className="font-mono-tech mt-8 text-xs text-[#536373] uppercase">
                  Engineering Highlights
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-[#536373]">
                  {activeProduct.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#F0643B]" aria-hidden="true" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-8 divide-y divide-[#14263A]/10 border-y border-[#14263A]/10">
                  {activeProduct.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
                    >
                      <dt className="font-mono-tech text-xs text-[#536373]">
                        {spec.label}
                      </dt>
                      <dd className="text-sm font-medium text-[#14263A] sm:text-right">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 font-mono-tech text-[11px] text-[#536373]/65">
                  {activeProduct.configNote}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#14263A] px-6 py-3 text-xs font-semibold text-[#F5F3ED] transition-colors hover:bg-[#536373]"
                >
                  Request Equipment Datasheet
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/calculator"
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[#14263A]/20 px-6 py-3 text-xs font-semibold text-[#14263A] transition-colors hover:border-[#14263A]"
                >
                  Size Your System
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
