import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { COMPANY_CONFIG } from '../config/company';
import { SOLAR_PROJECTS } from '../data/projects';
import { ArchitecturalImage } from '../components/ui/ArchitecturalImage';
import { EnquiryForm } from '../components/forms/EnquiryForm';
import { usePageSeo } from '../hooks/usePageSeo';

const RESIDENTIAL_STEPS = [
  {
    step: '01',
    title: 'Home Load & Roof Audit',
    body: 'We review historical electricity consumption, roof pitch, orientation, structural rafters, and tree shading.',
  },
  {
    step: '02',
    title: 'Architectural Array Layout',
    body: 'Panels are arranged symmetrically with flush dark framing and concealed roof cable transitions.',
  },
  {
    step: '03',
    title: 'Clean Installation',
    body: 'Typically completed within 1–3 days once approvals are confirmed, keeping interiors undisturbed.',
  },
  {
    step: '04',
    title: 'Commissioning & App Handover',
    body: 'Full electrical testing, utility export configuration, and walkthrough of your live energy dashboard.',
  },
];

export function ResidentialPage() {
  usePageSeo(
    'Residential Solar Solutions',
    'Architectural rooftop solar arrays, hybrid inverters, and optional LFP battery storage thoughtfully designed for modern homes.',
    '/residential',
  );

  const residentialProjects = SOLAR_PROJECTS.filter((p) => p.category === 'residential');

  return (
    <div>
      {/* Editorial Dark Hero */}
      <section className="surface-midnight border-b border-white/10 py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:items-center lg:px-10">
          <div className="lg:col-span-6">
            <p className="font-mono-tech text-xs tracking-[0.18em] text-[#F0643B] uppercase">
              Residential Solar
            </p>
            <h1 className="font-display mt-4 text-[clamp(2.25rem,4.5vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-[#FFFFFF]">
              Energy that starts at home.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#D7DFE5] sm:text-lg">
              Thoughtfully engineered residential solar installations designed to integrate
              quietly with contemporary rooflines while lowering daytime grid reliance and
              preparing your home for storage and EV charging.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="#residential-enquiry"
                className="inline-flex min-h-[48px] items-center gap-2 bg-[#F0643B] px-6 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#d9542e]"
              >
                Request Home Assessment
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                to="/calculator"
                className="inline-flex min-h-[48px] items-center gap-2 border border-white/25 px-6 py-3 text-sm font-medium text-[#F5F3ED] transition-colors hover:border-white"
              >
                Estimate Home Savings
              </Link>
            </div>
          </div>

          <div className="overflow-hidden border border-white/12 lg:col-span-6">
            <ArchitecturalImage
              src={COMPANY_CONFIG.media.residential}
              alt="Modern limestone and timber residence with sleek integrated dark solar array"
              loading="eager"
              className="h-[340px] w-full object-cover lg:h-[460px]"
            />
          </div>
        </div>
      </section>

      {/* How Home Solar Works & Core Components */}
      <section className="surface-porcelain py-20 lg:py-28">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono-tech text-xs text-[#536373] uppercase">
                Home Architecture
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#14263A]">
                Designed around daily household rhythms.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#536373]/80 sm:text-base">
                Daytime generation supplies refrigeration, climate control, home offices, and
                heat-pump loads directly. Adding optional modular LFP storage shifts midday
                surplus into the evening peak—and keeps essential circuits running during grid outages.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  title: 'Flush Dark Solar Modules',
                  body: 'All-black monocrystalline cells paired with dark anodized rails sit cleanly against metal, slate, or tile roofs.',
                },
                {
                  title: 'Quiet Hybrid Inverter',
                  body: 'Mounted discreetly in a garage or utility alcove with multi-MPPT string optimization and live monitoring.',
                },
                {
                  title: 'Optional Evening Storage',
                  body: 'Modular lithium iron phosphate batteries store daytime surplus for dinner, lighting, and overnight backup.',
                },
                {
                  title: 'Practical Considerations',
                  body: 'Roof orientation, shading from nearby trees, and local export tariffs all shape ideal array sizing—we model these before you commit.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="border border-[#14263A]/10 bg-[#FFFFFF] p-6"
                >
                  <h3 className="font-display text-lg font-semibold text-[#14263A]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#536373]/80">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 4-Step Home Installation Process */}
          <div className="mt-20 border-t border-[#14263A]/12 pt-16">
            <h2 className="font-display text-2xl font-semibold text-[#14263A] sm:text-3xl">
              Residential installation process
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {RESIDENTIAL_STEPS.map((s) => (
                <div key={s.step} className="border border-[#14263A]/10 bg-[#FFFFFF] p-6">
                  <span className="font-mono-tech text-xs text-[#F0643B]">{s.step}</span>
                  <h3 className="font-display mt-3 text-base font-semibold text-[#14263A]">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#536373]/80">
                    {s.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Relevant Residential Archetypes */}
          <div className="mt-20 border-t border-[#14263A]/12 pt-16">
            <h2 className="font-display text-2xl font-semibold text-[#14263A]">
              Residential reference profiles
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
              {residentialProjects.map((project) => (
                <article
                  key={project.slug}
                  className="overflow-hidden border border-[#14263A]/10 bg-[#FFFFFF]"
                >
                  <ArchitecturalImage
                    src={project.image}
                    alt={project.title}
                    className="h-64 w-full object-cover"
                  />
                  <div className="p-6">
                    <p className="font-mono-tech text-xs text-[#536373]">
                      {project.capacityLabel} · {project.statusLabel}
                    </p>
                    <h3 className="font-display mt-2 text-xl font-semibold text-[#14263A]">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#536373]/80">
                      {project.shortDescription}
                    </p>
                    <Link
                      to={`/projects/${project.slug}`}
                      className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#14263A] hover:text-[#F0643B]"
                    >
                      Inspect reference profile <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Residential Enquiry Form */}
      <section
        id="residential-enquiry"
        className="surface-midnight border-t border-white/10 py-20 lg:py-24"
      >
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-5">
            <p className="font-mono-tech text-xs text-[#F0643B] uppercase">
              Home Consultation
            </p>
            <h2 className="font-display mt-3 text-3xl font-semibold text-[#FFFFFF]">
              Request a residential roof assessment.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#D7DFE5]">
              Share your property location and typical electricity usage. Our engineering team
              prepares a clear system layout and itemised quotation tailored to your roof.
            </p>
          </div>
          <div className="lg:col-span-7">
            <EnquiryForm
              defaultPropertyType="residential"
              defaultService="Residential Solar & Storage Assessment"
              theme="dark"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
