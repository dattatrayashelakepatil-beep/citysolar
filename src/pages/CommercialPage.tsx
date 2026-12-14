import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { COMPANY_CONFIG } from '../config/company';
import { SOLAR_PROJECTS } from '../data/projects';
import { ArchitecturalImage } from '../components/ui/ArchitecturalImage';
import { EnquiryForm } from '../components/forms/EnquiryForm';
import { usePageSeo } from '../hooks/usePageSeo';

export function CommercialPage() {
  usePageSeo(
    'Commercial Solar Solutions',
    'Commercial rooftop photovoltaic installations engineered around daytime business loads, roof membrane integrity, and predictable operating costs.',
    '/commercial',
  );

  const commercialProjects = SOLAR_PROJECTS.filter((p) => p.category === 'commercial');

  return (
    <div>
      <section className="surface-midnight border-b border-white/10 py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:items-center lg:px-10">
          <div className="lg:col-span-6">
            <p className="font-mono-tech text-xs tracking-[0.18em] text-[#F0643B] uppercase">
              Commercial Solar
            </p>
            <h1 className="font-display mt-4 text-[clamp(2.25rem,4.5vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-[#FFFFFF]">
              A smarter way to power business.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D7DFE5] sm:text-lg">
              Commercial properties draw peak electricity during daylight working hours—making
              on-site rooftop generation a direct, high-utilization match for offices, retail
              centres, hospitality estates, and commercial campuses.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="#commercial-enquiry"
                className="inline-flex min-h-[48px] items-center gap-2 bg-[#F0643B] px-6 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#d9542e]"
              >
                Schedule Commercial Consultation
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                to="/calculator"
                className="inline-flex min-h-[48px] items-center gap-2 border border-white/25 px-6 py-3 text-sm font-medium text-[#F5F3ED] transition-colors hover:border-white"
              >
                Model Commercial Savings
              </Link>
            </div>
          </div>

          <div className="overflow-hidden border border-white/12 lg:col-span-6">
            <ArchitecturalImage
              src={COMPANY_CONFIG.media.commercial}
              alt="Aerial view of modern commercial office campus with precision rooftop solar array"
              loading="eager"
              className="h-[340px] w-full object-cover lg:h-[460px]"
            />
          </div>
        </div>
      </section>

      <section className="surface-porcelain py-20 lg:py-28">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                kicker: '01. Load Profiling',
                title: 'Aligned with business hours',
                body: 'We analyse 15- or 30-minute interval meter data to size arrays around actual daytime consumption, HVAC cycles, and peak demand charges.',
              },
              {
                kicker: '02. Roof Engineering',
                title: 'Membrane-safe ballasted arrays',
                body: 'Low-tilt aerodynamic ballasted structures protect flat commercial waterproofing membranes while respecting fire walkways and parapet setbacks.',
              },
              {
                kicker: '03. Continuity',
                title: 'Zero operational downtime',
                body: 'Installation staging, crane lifts, and switchboard tie-ins are scheduled around tenant hours to avoid disrupting daily business operations.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="border border-[#14263A]/10 bg-[#FFFFFF] p-8"
              >
                <p className="font-mono-tech text-xs text-[#536373]">{item.kicker}</p>
                <h2 className="font-display mt-3 text-xl font-semibold text-[#14263A]">
                  {item.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#536373]/80">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          {commercialProjects.length > 0 && (
            <div className="mt-20 border-t border-[#14263A]/12 pt-16">
              <h2 className="font-display text-2xl font-semibold text-[#14263A]">
                Commercial engineering archetype
              </h2>
              <div className="mt-8 grid grid-cols-1 gap-8 border border-[#14263A]/10 bg-[#FFFFFF] lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <ArchitecturalImage
                    src={commercialProjects[0].image}
                    alt={commercialProjects[0].title}
                    className="h-full min-h-[300px] w-full object-cover"
                  />
                </div>
                <div className="flex flex-col justify-between p-8 lg:col-span-5">
                  <div>
                    <p className="font-mono-tech text-xs text-[#536373]">
                      {commercialProjects[0].capacityLabel} · {commercialProjects[0].statusLabel}
                    </p>
                    <h3 className="font-display mt-3 text-2xl font-semibold text-[#14263A]">
                      {commercialProjects[0].title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#536373]/80">
                      {commercialProjects[0].overview}
                    </p>
                  </div>
                  <Link
                    to={`/projects/${commercialProjects[0].slug}`}
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#14263A] hover:text-[#F0643B]"
                  >
                    Read technical brief <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section
        id="commercial-enquiry"
        className="surface-midnight border-t border-white/10 py-20 lg:py-24"
      >
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-5">
            <p className="font-mono-tech text-xs text-[#F0643B] uppercase">
              Commercial Engineering Desk
            </p>
            <h2 className="font-display mt-3 text-3xl font-semibold text-[#FFFFFF]">
              Request a commercial feasibility review.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#D7DFE5]">
              Provide your facility location and approximate monthly electricity expenditure.
              We deliver an engineering layout, shading analysis, and financial model.
            </p>
          </div>
          <div className="lg:col-span-7">
            <EnquiryForm
              defaultPropertyType="commercial"
              defaultService="Commercial Rooftop Solar Assessment"
              theme="dark"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
