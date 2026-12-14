import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { COMPANY_CONFIG } from '../../config/company';
import { ArchitecturalImage } from '../ui/ArchitecturalImage';

export function SolutionsSection() {
  const { supportedSectors, media } = COMPANY_CONFIG;

  return (
    <section
      id="solutions"
      aria-labelledby="solutions-heading"
      className="surface-ivory py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs tracking-[0.16em] text-[#829186] uppercase">
              01. Solar Solutions
            </p>
            <h2
              id="solutions-heading"
              className="font-display mt-3 text-[clamp(2rem,3.6vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#101412]"
            >
              Energy, reimagined around architecture.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#252A27]/80">
            Every roofline carries distinct structural, aesthetic, and electrical requirements.
            We engineer dedicated solar systems across residential, commercial, and industrial estates.
          </p>
        </div>

        {/* Editorial Composition: 1 Full-Width Primary Residential Feature + 2 Asymmetric Supporting Plates */}
        <div className="mt-14 space-y-8">
          {supportedSectors.residential && (
            <article className="group grid grid-cols-1 overflow-hidden border border-[#101412]/10 bg-[#FFFFFF] lg:grid-cols-12 lg:items-stretch">
              <div className="overflow-hidden lg:col-span-7">
                <ArchitecturalImage
                  src={media.residential}
                  alt="Modern timber and limestone home with integrated dark rooftop solar panels"
                  className="h-[320px] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] lg:h-full lg:min-h-[440px]"
                />
              </div>
              <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-5 lg:p-12">
                <div>
                  <p className="font-mono-tech text-xs text-[#829186]">
                    Residential Solar · Homes & Architectural Estates
                  </p>
                  <h3 className="font-display mt-4 text-2xl font-semibold tracking-tight text-[#101412] sm:text-3xl">
                    Energy that starts at home.
                  </h3>
                  <p className="mt-4 text-base leading-relaxed text-[#252A27]/80">
                    Thoughtfully designed solar installations that help homeowners make better
                    use of the energy available to them—integrating flush dark modules, quiet
                    hybrid inverters, and optional battery autonomy.
                  </p>
                </div>

                <div className="mt-8 border-t border-[#101412]/10 pt-6">
                  <Link
                    to="/residential"
                    className="inline-flex min-h-[44px] items-center gap-2.5 text-sm font-semibold text-[#101412] transition-colors hover:text-[#b47b1e]"
                  >
                    <span>Explore Residential</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            </article>
          )}

          {/* Asymmetric 7 / 5 Split for Commercial & Industrial */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {supportedSectors.commercial && (
              <article className="group flex flex-col justify-between overflow-hidden border border-[#101412]/10 bg-[#FFFFFF] lg:col-span-7">
                <div className="overflow-hidden">
                  <ArchitecturalImage
                    src={media.commercial}
                    alt="Contemporary commercial office headquarters featuring an expansive flat-roof solar array"
                    className="h-[280px] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] sm:h-[340px]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-8 sm:p-10">
                  <div>
                    <p className="font-mono-tech text-xs text-[#829186]">
                      Commercial Solar · Offices, Retail & Campuses
                    </p>
                    <h3 className="font-display mt-3 text-2xl font-semibold tracking-tight text-[#101412]">
                      A smarter way to power business.
                    </h3>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#252A27]/80">
                      Solar energy solutions designed around commercial electricity requirements
                      and available rooftop space, matching daytime operating curves directly.
                    </p>
                  </div>
                  <div className="mt-7 border-t border-[#101412]/10 pt-5">
                    <Link
                      to="/commercial"
                      className="inline-flex min-h-[44px] items-center gap-2.5 text-sm font-semibold text-[#101412] transition-colors hover:text-[#b47b1e]"
                    >
                      <span>Explore Commercial</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </article>
            )}

            {supportedSectors.industrial && (
              <article className="group flex flex-col justify-between overflow-hidden border border-[#101412]/10 bg-[#101412] text-[#F5F4EF] lg:col-span-5">
                <div className="overflow-hidden">
                  <ArchitecturalImage
                    src={media.industrial}
                    alt="Large industrial manufacturing facility with extensive rooftop solar infrastructure"
                    className="h-[280px] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] sm:h-[340px]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-8 sm:p-10">
                  <div>
                    <p className="font-mono-tech text-xs text-[#E9A943]">
                      Industrial Solar · Manufacturing & Logistics
                    </p>
                    <h3 className="font-display mt-3 text-2xl font-semibold tracking-tight text-[#FFFFFF]">
                      Powering industry forward.
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#A6ACA7]">
                      Explore solar solutions designed for larger energy requirements and
                      demanding operating environments, engineered with structural and grid rigor.
                    </p>
                  </div>
                  <div className="mt-7 border-t border-white/12 pt-5">
                    <Link
                      to="/industrial"
                      className="inline-flex min-h-[44px] items-center gap-2.5 text-sm font-semibold text-[#E9A943] transition-colors hover:text-[#f5c46c]"
                    >
                      <span>Explore Industrial</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </article>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
