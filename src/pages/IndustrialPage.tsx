import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { COMPANY_CONFIG } from '../config/company';
import { SOLAR_PROJECTS } from '../data/projects';
import { ArchitecturalImage } from '../components/ui/ArchitecturalImage';
import { EnquiryForm } from '../components/forms/EnquiryForm';
import { usePageSeo } from '../hooks/usePageSeo';

export function IndustrialPage() {
  usePageSeo(
    'Industrial Solar Solutions',
    'High-capacity rooftop photovoltaic infrastructure engineered for manufacturing facilities, cold storage, and logistics hubs.',
    '/industrial',
  );

  const industrialProjects = SOLAR_PROJECTS.filter((p) => p.category === 'industrial');

  return (
    <div>
      <section className="surface-obsidian border-b border-white/10 py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:items-center lg:px-10">
          <div className="lg:col-span-6">
            <p className="font-mono-tech text-xs tracking-[0.18em] text-[#E9A943] uppercase">
              Industrial Solar
            </p>
            <h1 className="font-display mt-4 text-[clamp(2.25rem,4.5vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-[#FFFFFF]">
              Powering industry forward.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#A6ACA7] sm:text-lg">
              Large-span manufacturing plants, distribution warehouses, and processing sites
              combine substantial daytime electricity demand with expansive structural roof
              surfaces—ideal for disciplined, multi-hundred-kilowatt and megawatt-class solar.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="#industrial-enquiry"
                className="inline-flex min-h-[48px] items-center gap-2 bg-[#E9A943] px-6 py-3 text-sm font-semibold text-[#101412] transition-colors hover:bg-[#f0b95d]"
              >
                Request Industrial Engineering Review
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                to="/calculator"
                className="inline-flex min-h-[48px] items-center gap-2 border border-white/25 px-6 py-3 text-sm font-medium text-[#F5F4EF] transition-colors hover:border-white"
              >
                Estimate Industrial Sizing
              </Link>
            </div>
          </div>

          <div className="overflow-hidden border border-white/12 lg:col-span-6">
            <ArchitecturalImage
              src={COMPANY_CONFIG.media.industrial}
              alt="Aerial view of modern industrial manufacturing plant with megawatt-scale rooftop solar array"
              loading="eager"
              className="h-[340px] w-full object-cover lg:h-[460px]"
            />
          </div>
        </div>
      </section>

      <section className="surface-ivory py-20 lg:py-28">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs text-[#829186] uppercase">
              Capacity & Engineering Rigor
            </p>
            <h2 className="font-display mt-3 text-3xl font-semibold text-[#101412]">
              Engineered for demanding operating environments.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Structural Load Verification',
                body: 'Purlin, truss, and wind-uplift engineering sign-off before a single rail is anchored to wide-span metal decks.',
              },
              {
                title: 'Grid & Protection Relay Design',
                body: 'Three-phase interconnection, export control, and utility protection relays matched to industrial switchgear.',
              },
              {
                title: 'Phased Safe Execution',
                body: 'Strict working-at-heights zoning and isolated electrical tie-in schedules maintain continuous factory production.',
              },
              {
                title: 'SCADA & O&M Readiness',
                body: 'String-level monitoring, thermographic baseline commissioning, and structured preventative maintenance plans.',
              },
            ].map((item) => (
              <div key={item.title} className="border border-[#101412]/10 bg-[#FFFFFF] p-6">
                <h3 className="font-display text-lg font-semibold text-[#101412]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#252A27]/80">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          {industrialProjects.length > 0 && (
            <div className="mt-16 border border-[#101412]/10 bg-[#FFFFFF] p-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="font-mono-tech text-xs text-[#829186]">
                    {industrialProjects[0].capacityLabel} · {industrialProjects[0].statusLabel}
                  </p>
                  <h3 className="font-display mt-2 text-2xl font-semibold text-[#101412]">
                    {industrialProjects[0].title}
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm text-[#252A27]/80">
                    {industrialProjects[0].overview}
                  </p>
                </div>
                <Link
                  to={`/projects/${industrialProjects[0].slug}`}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 bg-[#101412] px-5 py-2.5 text-xs font-semibold text-[#F5F4EF] hover:bg-[#252A27]"
                >
                  Inspect Brief <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <section
        id="industrial-enquiry"
        className="surface-obsidian border-t border-white/10 py-20 lg:py-24"
      >
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-5">
            <p className="font-mono-tech text-xs text-[#E9A943] uppercase">
              Industrial Projects Team
            </p>
            <h2 className="font-display mt-3 text-3xl font-semibold text-[#FFFFFF]">
              Discuss your facility requirements.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#A6ACA7]">
              Share roof span area, transformer capacity if known, and site location to
              initiate a preliminary engineering assessment.
            </p>
          </div>
          <div className="lg:col-span-7">
            <EnquiryForm
              defaultPropertyType="industrial"
              defaultService="Industrial Solar Infrastructure Engineering"
              theme="dark"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
