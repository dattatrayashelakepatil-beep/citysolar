import { COMPANY_CONFIG } from '../../config/company';

const PILLARS = [
  {
    number: '01',
    title: 'Quality',
    description:
      'We specify IEC-certified photovoltaic hardware, anodized structural racking, and clean conduit routing engineered for decades of rooftop exposure.',
    evidence: 'IEC 61215 / 61730 equipment criteria and documented torque & weatherproofing protocols.',
  },
  {
    number: '02',
    title: 'Expertise',
    description:
      'Every residential, commercial, and industrial installation begins with electrical load profiling, shading simulation, and roof structural review.',
    evidence: 'Licensed electrical design and site-specific inverter/string matching prior to construction.',
  },
  {
    number: '03',
    title: 'Transparency',
    description:
      'Proposals itemise hardware models, installation scope, warranty terms, and indicative generation assumptions clearly—without inflated savings promises.',
    evidence: 'Clear itemised fixed-scope quotes with realistic performance ranges.',
  },
  {
    number: '04',
    title: 'Support',
    description:
      'Our relationship continues beyond commissioning with system handover training, monitoring verification, and responsive post-installation technical assistance.',
    evidence: 'Commissioning documentation pack and direct technical support desk.',
  },
];

export function WhyCitySolarSection() {
  return (
    <section
      id="why-city-solar"
      aria-labelledby="why-heading"
      className="surface-porcelain py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="font-mono-tech text-xs tracking-[0.16em] text-[#536373] uppercase">
            07. Engineering Standards
          </p>
          <h2
            id="why-heading"
            className="font-display mt-3 text-[clamp(2rem,3.6vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#14263A]"
          >
            Why CITY SOLAR.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#536373]/80 sm:text-base">
            Clean energy infrastructure should perform reliably for twenty-five years and
            respect the architecture it sits upon. Four operational disciplines guide every project.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 divide-y divide-[#14263A]/12 border-y border-[#14263A]/12 md:grid-cols-2 md:divide-x md:divide-y-0 lg:grid-cols-4">
          {PILLARS.map((pillar) => (
            <div key={pillar.title} className="flex flex-col justify-between py-8 md:px-7 md:first:pl-0 md:last:pr-0">
              <div>
                <span className="font-mono-tech text-xs text-[#F0643B]">
                  {pillar.number}
                </span>
                <h3 className="font-display mt-3 text-xl font-semibold text-[#14263A]">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#536373]/80">
                  {pillar.description}
                </p>
              </div>
              <p className="mt-6 border-t border-[#14263A]/10 pt-4 font-mono-tech text-[11px] leading-relaxed text-[#536373]">
                {pillar.evidence}
              </p>
            </div>
          ))}
        </div>

        {/* Compliance & Credentials Strip */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {COMPANY_CONFIG.certifications.map((cert) => (
            <div
              key={cert.id}
              className="border border-[#14263A]/10 bg-[#FFFFFF] p-5"
            >
              <h4 className="font-display text-sm font-semibold text-[#14263A]">
                {cert.name}
              </h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[#536373]/75">
                {cert.scope}
              </p>
              <p className="mt-3 font-mono-tech text-[11px] text-[#536373]">
                {cert.status}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
