import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import type { PropertySector } from '../config/calculatorConfig';
import { SOLAR_PROJECTS } from '../data/projects';
import { ArchitecturalImage } from '../components/ui/ArchitecturalImage';
import { usePageSeo } from '../hooks/usePageSeo';

type FilterSector = 'all' | PropertySector;

export function ProjectsPage() {
  usePageSeo(
    'Projects & Engineering Archetypes',
    'Explore CITY SOLAR residential, commercial, and industrial rooftop solar architectural profiles and system specifications.',
    '/projects',
  );

  const [sectorFilter, setSectorFilter] = useState<FilterSector>('all');
  const [activeMapSlug, setActiveMapSlug] = useState<string>(SOLAR_PROJECTS[0].slug);

  const filtered = useMemo(() => {
    if (sectorFilter === 'all') return SOLAR_PROJECTS;
    return SOLAR_PROJECTS.filter((p) => p.category === sectorFilter);
  }, [sectorFilter]);

  const activeMapProject =
    SOLAR_PROJECTS.find((p) => p.slug === activeMapSlug) ?? SOLAR_PROJECTS[0];

  return (
    <div>
      <section className="surface-midnight border-b border-white/10 py-20 lg:py-24">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <p className="font-mono-tech text-xs tracking-[0.18em] text-[#F0643B] uppercase">
            Projects & Reference Architecture
          </p>
          <h1 className="font-display mt-4 max-w-3xl text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-[#FFFFFF]">
            Engineered across every roofline scale.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#D7DFE5]">
            Inspect how CITY SOLAR structures photovoltaic installations across residences,
            commercial offices, and wide-span industrial plants. Each entry clearly reflects
            reference engineering archetypes until verified client installations are published.
          </p>

          {/* Interactive Category Filter Bar */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            <div
              role="group"
              aria-label="Filter projects by sector"
              className="flex flex-wrap gap-2"
            >
              {(
                [
                  { id: 'all', label: 'All Sectors' },
                  { id: 'residential', label: 'Residential' },
                  { id: 'commercial', label: 'Commercial' },
                  { id: 'industrial', label: 'Industrial' },
                ] as { id: FilterSector; label: string }[]
              ).map((tab) => {
                const active = sectorFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSectorFilter(tab.id)}
                    className={`min-h-[42px] border px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'border-[#F0643B] bg-[#F0643B] text-[#FFFFFF]'
                        : 'border-white/20 bg-[#0D1B2A] text-[#F5F3ED] hover:border-white/50'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <span className="font-mono-tech text-xs text-[#536373]" data-testid="projects-count">
              Showing {filtered.length} of {SOLAR_PROJECTS.length} profiles
            </span>
          </div>
        </div>
      </section>

      {/* Filtered Project Grid */}
      <section className="surface-porcelain py-16 lg:py-24">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {filtered.map((project) => (
              <article
                key={project.slug}
                className="group flex flex-col justify-between overflow-hidden border border-[#14263A]/12 bg-[#FFFFFF]"
              >
                <div>
                  <div className="overflow-hidden">
                    <ArchitecturalImage
                      src={project.image}
                      alt={project.title}
                      className="h-72 w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-8">
                    <p className="font-mono-tech text-xs text-[#536373]">
                      {project.categoryLabel} · {project.capacityLabel}
                    </p>
                    <h2 className="font-display mt-3 text-2xl font-semibold text-[#14263A]">
                      {project.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#536373]/80">
                      {project.shortDescription}
                    </p>
                    <p className="mt-4 font-mono-tech text-[11px] text-[#536373]">
                      {project.statusLabel} · {project.location}
                    </p>
                  </div>
                </div>
                <div className="border-t border-[#14263A]/10 px-8 py-5">
                  <Link
                    to={`/projects/${project.slug}`}
                    className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-[#14263A] hover:text-[#F0643B]"
                  >
                    Open full engineering brief
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {/* Interactive Regional Deployment Map Framework (Ready for Confirmed GPS Records) */}
          <div className="mt-20 border border-[#14263A]/12 bg-[#14263A] p-8 text-[#F5F3ED] lg:p-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <p className="font-mono-tech text-xs text-[#F0643B] uppercase">
                  Deployment Architecture Map
                </p>
                <h2 className="font-display mt-3 text-2xl font-semibold text-[#FFFFFF]">
                  Interactive site registry framework.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#D7DFE5]">
                  Select an engineering archetype marker to preview its structural profile.
                  Live geographic coordinates populate automatically once confirmed installation
                  locations are added to the CITY SOLAR project dataset.
                </p>

                <div className="mt-6 border border-white/12 bg-[#0D1B2A] p-5">
                  <p className="font-mono-tech text-[11px] text-[#F0643B]">
                    {activeMapProject.mapRegion.zoneLabel}
                  </p>
                  <h3 className="font-display mt-1.5 text-lg font-semibold text-[#FFFFFF]">
                    {activeMapProject.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#D7DFE5]">
                    {activeMapProject.roofArchitecture} · {activeMapProject.capacityLabel}
                  </p>
                  <Link
                    to={`/projects/${activeMapProject.slug}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F0643B] hover:underline"
                  >
                    View specifications <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="relative aspect-[16/10] w-full border border-white/12 bg-[#151A17] lg:col-span-7">
                {/* Clean Architectural Coordinate Grid SVG */}
                <svg
                  viewBox="0 0 100 62"
                  className="h-full w-full"
                  aria-hidden="true"
                >
                  {Array.from({ length: 9 }).map((_, idx) => (
                    <line
                      key={`v-${idx}`}
                      x1={(idx + 1) * 10}
                      y1={0}
                      x2={(idx + 1) * 10}
                      y2={62}
                      stroke="#536373"
                      strokeOpacity="0.14"
                      strokeWidth="0.25"
                    />
                  ))}
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <line
                      key={`h-${idx}`}
                      x1={0}
                      y1={(idx + 1) * 10.3}
                      x2={100}
                      y2={(idx + 1) * 10.3}
                      stroke="#536373"
                      strokeOpacity="0.14"
                      strokeWidth="0.25"
                    />
                  ))}
                  <path
                    d="M 8 52 Q 30 34, 52 38 T 92 22"
                    fill="none"
                    stroke="#536373"
                    strokeOpacity="0.28"
                    strokeWidth="0.4"
                  />
                </svg>

                {SOLAR_PROJECTS.map((project) => {
                  const selected = project.slug === activeMapProject.slug;
                  return (
                    <button
                      key={project.slug}
                      type="button"
                      onClick={() => setActiveMapSlug(project.slug)}
                      aria-label={`Inspect ${project.title}`}
                      style={{
                        left: `${project.mapRegion.x}%`,
                        top: `${project.mapRegion.y}%`,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 border px-2.5 py-1.5 font-mono-tech text-[11px] transition-colors ${
                        selected
                          ? 'z-10 border-[#F0643B] bg-[#F0643B] font-medium text-[#FFFFFF]'
                          : 'border-white/25 bg-[#14263A]/90 text-[#F5F3ED] hover:border-[#F0643B]'
                      }`}
                    >
                      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="hidden sm:inline">{project.category}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
