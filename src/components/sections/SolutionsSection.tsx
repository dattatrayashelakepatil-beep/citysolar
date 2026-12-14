import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { COMPANY_CONFIG } from '../../config/company';
import { ArchitecturalImage } from '../ui/ArchitecturalImage';

interface SectorItem {
  id: 'residential' | 'commercial' | 'industrial';
  code: string;
  label: string;
  subtitle: string;
  headline: string;
  summary: string;
  metrics: { label: string; value: string }[];
  to: string;
  cta: string;
  image: string;
  alt: string;
  enabled: boolean;
}

export function SolutionsSection() {
  const { supportedSectors, media } = COMPANY_CONFIG;

  const sectors: SectorItem[] = (
    [
      {
        id: 'residential',
        code: '01',
        label: 'Residential Solar',
        subtitle: 'Homes & Architectural Estates',
        headline: 'Energy that starts at home.',
        summary:
          'Thoughtfully designed solar installations that help homeowners make better use of the energy available to them, integrating flush dark modules, quiet hybrid inverters, and optional battery autonomy.',
        metrics: [
          { label: 'Typical Capacity', value: '3 – 20 kWp' },
          { label: 'Roof Integration', value: 'Flush-rail anodized black' },
          { label: 'Storage Option', value: '10 – 40 kWh LFP reserve' },
        ],
        to: '/residential',
        cta: 'Explore Residential',
        image: media.residential,
        alt: 'Architectural residence with integrated rooftop solar panels',
        enabled: supportedSectors.residential,
      },
      {
        id: 'commercial',
        code: '02',
        label: 'Commercial Solar',
        subtitle: 'Offices, Retail & Campuses',
        headline: 'A smarter way to power business.',
        summary:
          'Solar energy solutions designed around commercial electricity requirements and available rooftop space, matching daytime operating curves directly with three-phase inverter efficiency.',
        metrics: [
          { label: 'Typical Capacity', value: '15 – 250 kWp' },
          { label: 'Mounting Geometry', value: 'Aerodynamic east-west ballasted' },
          { label: 'Grid Control', value: 'Three-phase CT export management' },
        ],
        to: '/commercial',
        cta: 'Explore Commercial',
        image: media.commercial,
        alt: 'Modern commercial building with flat-roof solar array',
        enabled: supportedSectors.commercial,
      },
      {
        id: 'industrial',
        code: '03',
        label: 'Industrial Solar',
        subtitle: 'Manufacturing & Logistics',
        headline: 'Powering industry forward.',
        summary:
          'High-capacity rooftop infrastructure engineered for demanding operating environments, delivering structural wind-load rigor, phased installation, and multi-inverter telemetry.',
        metrics: [
          { label: 'Typical Capacity', value: '100 kWp – 2.5 MWp+' },
          { label: 'Structural Standard', value: 'Purlin-matched wind engineering' },
          { label: 'Continuity', value: 'Phased zero-downtime deployment' },
        ],
        to: '/industrial',
        cta: 'Explore Industrial',
        image: media.industrial,
        alt: 'Large industrial logistics facility with rooftop solar installation',
        enabled: supportedSectors.industrial,
      },
    ] as SectorItem[]
  ).filter((s) => s.enabled);

  const [activeId, setActiveId] = useState<SectorItem['id']>(sectors[0]?.id ?? 'residential');
  const activeSector = sectors.find((s) => s.id === activeId) ?? sectors[0];

  if (!activeSector) return null;

  return (
    <section
      id="solutions"
      aria-labelledby="solutions-heading"
      className="surface-porcelain py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs tracking-[0.18em] text-[#F0643B] uppercase">
              02. Solar Solutions
            </p>
            <h2
              id="solutions-heading"
              className="font-display mt-3 text-[clamp(2rem,3.8vw,3.4rem)] font-medium leading-[1.06] tracking-[-0.025em] text-[#14263A]"
            >
              Architecture-first energy systems.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#536373]">
            Every roofline carries distinct structural, aesthetic, and electrical requirements.
            Select a sector to inspect how CITY SOLAR engineers each deployment.
          </p>
        </div>

        {/* Asymmetric Split Composition: Sector Selector Rail + Large Architectural Plate */}
        <div className="mt-14 grid grid-cols-1 border border-[#D7DFE5] bg-[#FFFFFF] lg:grid-cols-12">
          {/* Left Sector Rail */}
          <div className="flex flex-col divide-y divide-[#D7DFE5] lg:col-span-5">
            {sectors.map((sector) => {
              const isSelected = sector.id === activeSector.id;
              return (
                <button
                  key={sector.id}
                  type="button"
                  onClick={() => setActiveId(sector.id)}
                  aria-pressed={isSelected}
                  className={`flex flex-1 flex-col justify-between border-l-4 px-7 py-7 text-left transition-colors ${
                    isSelected
                      ? 'border-[#F0643B] bg-[#F5F3ED]/65'
                      : 'border-transparent bg-[#FFFFFF] hover:bg-[#F5F3ED]/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono-tech text-xs text-[#F0643B]">
                      {sector.code} · {sector.label}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#536373]">
                      {sector.metrics[0].value}
                    </span>
                  </div>
                  <h3 className="font-display mt-3 text-xl font-medium text-[#14263A] sm:text-2xl">
                    {sector.headline}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#536373]">
                    {sector.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right Large Visual + Technical Brief */}
          <div className="flex flex-col border-t border-[#D7DFE5] lg:col-span-7 lg:border-l lg:border-t-0">
            <div className="overflow-hidden">
              <ArchitecturalImage
                src={activeSector.image}
                alt={activeSector.alt}
                aspectClassName="aspect-[16/10]"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-8 sm:p-10">
              <div>
                <p className="font-mono-tech text-xs tracking-wider text-[#536373] uppercase">
                  {activeSector.label} · {activeSector.subtitle}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#14263A]/85 sm:text-base">
                  {activeSector.summary}
                </p>

                <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-[#D7DFE5] pt-6 sm:grid-cols-3">
                  {activeSector.metrics.map((m) => (
                    <div key={m.label}>
                      <dt className="font-mono-tech text-[11px] text-[#536373] uppercase">
                        {m.label}
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-[#14263A]">
                        {m.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to={activeSector.to}
                  className="inline-flex min-h-[44px] items-center gap-2.5 bg-[#14263A] px-6 py-2.5 text-xs font-semibold tracking-wider text-[#FFFFFF] uppercase transition-colors hover:bg-[#F0643B]"
                >
                  <span>{activeSector.cta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/calculator"
                  className="inline-flex min-h-[44px] items-center gap-2 font-mono-tech text-xs font-medium text-[#14263A] underline underline-offset-4 hover:text-[#F0643B]"
                >
                  Model system size
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
