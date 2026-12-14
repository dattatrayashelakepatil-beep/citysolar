import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { COMPANY_CONFIG } from '../config/company';
import { ArchitecturalImage } from '../components/ui/ArchitecturalImage';
import { usePageSeo } from '../hooks/usePageSeo';

export function AboutPage() {
  usePageSeo(
    'About CITY SOLAR',
    'Learn about CITY SOLAR engineering standards, mission, vision, certifications, and commitment to architectural-grade solar energy infrastructure.',
    '/about',
  );

  return (
    <div>
      <section className="surface-obsidian border-b border-white/10 py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:items-center lg:px-10">
          <div className="lg:col-span-6">
            <p className="font-mono-tech text-xs tracking-[0.18em] text-[#E9A943] uppercase">
              About CITY SOLAR
            </p>
            <h1 className="font-display mt-4 text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-[#FFFFFF]">
              A new perspective on energy infrastructure.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#A6ACA7] sm:text-lg">
              CITY SOLAR was conceived around a direct observation: clean energy technology
              deserves the same engineering precision, architectural respect, and commercial
              transparency as the buildings it powers.
            </p>
          </div>
          <div className="overflow-hidden border border-white/12 lg:col-span-6">
            <ArchitecturalImage
              src={COMPANY_CONFIG.media.installationCraft}
              alt="Precision solar panel installation detail over dark standing-seam roof"
              loading="eager"
              className="h-[320px] w-full object-cover lg:h-[420px]"
            />
          </div>
        </div>
      </section>

      <section className="surface-ivory py-20 lg:py-28">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          {/* Mission & Vision */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="border border-[#101412]/12 bg-[#FFFFFF] p-8 sm:p-10">
              <p className="font-mono-tech text-xs text-[#829186] uppercase">Mission</p>
              <h2 className="font-display mt-3 text-2xl font-semibold text-[#101412]">
                Deliver dependable, architecturally integrated solar systems with complete technical clarity.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#252A27]/80">
                We guide homeowners, commercial operators, and industrial facilities from
                honest feasibility modeling through licensed installation and long-term support.
              </p>
            </div>
            <div className="border border-[#101412]/12 bg-[#101412] p-8 text-[#F5F4EF] sm:p-10">
              <p className="font-mono-tech text-xs text-[#E9A943] uppercase">Vision</p>
              <h2 className="font-display mt-3 text-2xl font-semibold text-[#FFFFFF]">
                Every roof engineered as a quiet, enduring clean-energy asset.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#A6ACA7]">
                Moving beyond short-term commodity installations toward resilient distributed
                generation, intelligent storage, and transparent performance across decades.
              </p>
            </div>
          </div>

          {/* Core Values */}
          <div className="mt-20 border-t border-[#101412]/12 pt-16">
            <h2 className="font-display text-3xl font-semibold text-[#101412]">
              Guiding engineering principles
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: 'Engineering First',
                  body: 'Proposals are grounded in real roof geometry, load intervals, and structural math.',
                },
                {
                  title: 'Architectural Respect',
                  body: 'Clean symmetry, concealed conduit routing, and dark low-glare hardware as standard.',
                },
                {
                  title: 'Honest Numbers',
                  body: 'Indicative savings ranges and clear disclaimers replace inflated sales projections.',
                },
                {
                  title: 'Enduring Accountability',
                  body: 'Documented commissioning records and accessible post-installation engineering support.',
                },
              ].map((val) => (
                <div key={val.title} className="border border-[#101412]/10 bg-[#FFFFFF] p-6">
                  <h3 className="font-display text-lg font-semibold text-[#101412]">
                    {val.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#252A27]/80">
                    {val.body}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Editable Company History & Leadership Profile Slots */}
          <div className="mt-20 grid grid-cols-1 gap-8 border-t border-[#101412]/12 pt-16 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono-tech text-xs text-[#829186] uppercase">
                Company Profile & Leadership
              </p>
              <h2 className="font-display mt-3 text-2xl font-semibold text-[#101412]">
                Verified history & leadership slots.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#252A27]/80">
                To uphold strict factual accuracy, founding dates, leadership biographies,
                and license registration IDs are left as structured company profile fields
                ready for CITY SOLAR’s confirmed corporate documentation.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {COMPANY_CONFIG.certifications.map((cert) => (
                <div key={cert.id} className="border border-[#101412]/10 bg-[#FFFFFF] p-6">
                  <h3 className="font-display text-base font-semibold text-[#101412]">
                    {cert.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#252A27]/80">
                    {cert.scope}
                  </p>
                  <p className="mt-3 font-mono-tech text-[11px] text-[#829186]">
                    {cert.status}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border border-[#101412]/12 bg-[#FFFFFF] p-8">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#101412]">
                Ready to discuss your property?
              </h2>
              <p className="mt-1 text-sm text-[#252A27]/80">
                Speak directly with our solar design team for an objective evaluation.
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex min-h-[46px] items-center gap-2 bg-[#E9A943] px-6 py-3 text-sm font-semibold text-[#101412] transition-colors hover:bg-[#f0b95d]"
            >
              Contact CITY SOLAR
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
