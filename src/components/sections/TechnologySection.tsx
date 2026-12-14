import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SOLAR_PRODUCTS, type ProductCategory } from '../../data/products';
import { ProductShowcaseScene } from '../3d/ProductShowcaseScene';

const FEATURED_CATEGORIES: ProductCategory[] = ['panels', 'inverters', 'batteries'];

export function TechnologySection() {
  const featured = SOLAR_PRODUCTS.filter((p) => FEATURED_CATEGORIES.includes(p.category));
  const [selectedId, setSelectedId] = useState<string>(featured[0].id);

  const activeProduct = featured.find((p) => p.id === selectedId) ?? featured[0];
  const isDark = activeProduct.theme === 'dark';

  return (
    <section
      id="technology"
      aria-labelledby="technology-heading"
      className="surface-porcelain py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs tracking-[0.18em] text-[#F0643B] uppercase">
              04. Hardware Architecture
            </p>
            <h2
              id="technology-heading"
              className="font-display mt-3 text-[clamp(2rem,3.8vw,3.4rem)] font-medium leading-[1.06] tracking-[-0.025em] text-[#14263A]"
            >
              Engineered for performance.
            </h2>
          </div>

          {/* Interactive Product Category Switcher */}
          <div
            role="tablist"
            aria-label="Core solar equipment categories"
            className="flex flex-wrap items-center gap-1 border border-[#D7DFE5] bg-[#FFFFFF] p-1"
          >
            {featured.map((product) => {
              const active = product.id === activeProduct.id;
              return (
                <button
                  key={product.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedId(product.id)}
                  className={`min-h-[40px] px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#14263A] text-[#FFFFFF]'
                      : 'text-[#536373] hover:bg-[#F5F3ED] hover:text-[#14263A]'
                  }`}
                >
                  {product.categoryLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Large 3D Hardware Studio + Technical Specification Ledger */}
        <div
          className={`mt-12 grid grid-cols-1 overflow-hidden border transition-colors duration-300 lg:grid-cols-12 lg:items-stretch ${
            isDark
              ? 'border-[#14263A] bg-[#14263A] text-[#F5F3ED]'
              : 'border-[#D7DFE5] bg-[#FFFFFF] text-[#14263A]'
          }`}
        >
          {/* Left: 3D Product Model */}
          <div className="min-h-[380px] lg:col-span-6 lg:min-h-[540px]">
            <ProductShowcaseScene
              category={activeProduct.category}
              theme={activeProduct.theme}
            />
          </div>

          {/* Right: Structured Specifications */}
          <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-6 lg:p-12">
            <div>
              <p
                className={`font-mono-tech text-xs uppercase ${
                  isDark ? 'text-[#F3C969]' : 'text-[#F0643B]'
                }`}
              >
                {activeProduct.categoryLabel} · Hardware Specification
              </p>
              <h3 className="font-display mt-3 text-2xl font-medium tracking-tight sm:text-3xl">
                {activeProduct.name}
              </h3>
              <p
                className={`mt-4 text-sm leading-relaxed sm:text-base ${
                  isDark ? 'text-[#D7DFE5]/85' : 'text-[#536373]'
                }`}
              >
                {activeProduct.summary}
              </p>

              {/* Spec Table */}
              <dl
                className={`mt-8 divide-y border-y ${
                  isDark ? 'divide-white/12 border-white/12' : 'divide-[#D7DFE5] border-[#D7DFE5]'
                }`}
              >
                {activeProduct.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-center sm:gap-4"
                  >
                    <dt
                      className={`font-mono-tech text-xs ${
                        isDark ? 'text-[#D7DFE5]/65' : 'text-[#536373]'
                      }`}
                    >
                      {spec.label}
                    </dt>
                    <dd className="text-sm font-medium sm:text-right">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <p
                className={`mt-4 font-mono-tech text-[11px] leading-relaxed ${
                  isDark ? 'text-[#D7DFE5]/60' : 'text-[#536373]'
                }`}
              >
                {activeProduct.configNote}
              </p>
            </div>

            <div className="mt-8 pt-4">
              <Link
                to="/technology"
                className={`inline-flex min-h-[44px] items-center gap-2.5 text-sm font-semibold transition-colors ${
                  isDark
                    ? 'text-[#F0643B] hover:text-[#f58564]'
                    : 'text-[#14263A] hover:text-[#F0643B]'
                }`}
              >
                <span>Explore our technology</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
