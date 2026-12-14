import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SOLAR_PROJECTS } from '../../data/projects';
import { ArchitecturalImage } from '../ui/ArchitecturalImage';

export function ProjectShowcaseSection() {
  const [featured, ...supporting] = SOLAR_PROJECTS;

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="surface-ivory py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs tracking-[0.16em] text-[#829186] uppercase">
              05. Project Architecture
            </p>
            <h2
              id="projects-heading"
              className="font-display mt-3 text-[clamp(2rem,3.6vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#101412]"
            >
              Built for real rooftops and real loads.
            </h2>
          </div>
          <Link
            to="/projects"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#101412] whitespace-nowrap transition-colors hover:text-[#b47b1e]"
          >
            <span>Explore all projects</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Asymmetrical Featured Project */}
        <article className="group mt-12 grid grid-cols-1 overflow-hidden border border-[#101412]/12 bg-[#FFFFFF] lg:grid-cols-12 lg:items-stretch">
          <div className="overflow-hidden lg:col-span-8">
            <ArchitecturalImage
              src={featured.image}
              alt={featured.title}
              className="h-[320px] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] lg:h-full lg:min-h-[460px]"
            />
          </div>
          <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-4">
            <div>
              <p className="font-mono-tech text-xs text-[#829186]">
                {featured.categoryLabel} · {featured.statusLabel}
              </p>
              <h3 className="font-display mt-4 text-2xl font-semibold tracking-tight text-[#101412]">
                {featured.title}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#252A27]/80">
                {featured.shortDescription}
              </p>

              <dl className="mt-7 divide-y divide-[#101412]/10 border-y border-[#101412]/10 text-xs">
                <div className="flex justify-between gap-4 py-3">
                  <dt className="font-mono-tech text-[#829186]">Capacity Class</dt>
                  <dd className="font-medium text-[#101412]">{featured.capacityLabel}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="font-mono-tech text-[#829186]">Roof Type</dt>
                  <dd className="text-right font-medium text-[#101412]">
                    {featured.roofArchitecture}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="font-mono-tech text-[#829186]">Location</dt>
                  <dd className="text-right font-medium text-[#252A27]/75">
                    {featured.location}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-8">
              <Link
                to={`/projects/${featured.slug}`}
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#101412] hover:text-[#b47b1e]"
              >
                <span>View engineering brief</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </article>

        {/* Supporting Curated 3-Project Grid */}
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
          {supporting.map((project) => (
            <article
              key={project.slug}
              className="group flex flex-col justify-between overflow-hidden border border-[#101412]/10 bg-[#FFFFFF]"
            >
              <div>
                <div className="overflow-hidden">
                  <ArchitecturalImage
                    src={project.image}
                    alt={project.title}
                    className="h-56 w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-6">
                  <p className="font-mono-tech text-[11px] text-[#829186]">
                    {project.categoryLabel} · {project.capacityLabel}
                  </p>
                  <h3 className="font-display mt-2.5 text-lg font-semibold text-[#101412]">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#252A27]/80">
                    {project.shortDescription}
                  </p>
                </div>
              </div>
              <div className="border-t border-[#101412]/10 px-6 py-4">
                <Link
                  to={`/projects/${project.slug}`}
                  className="inline-flex min-h-[36px] items-center gap-2 text-xs font-semibold text-[#101412] hover:text-[#b47b1e]"
                >
                  <span>Inspect specifications</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-6 font-mono-tech text-[11px] text-[#252A27]/65">
          Note: Displayed architectural case profiles illustrate CITY SOLAR engineering archetypes across property sectors and do not represent fabricated installation photographs or unverified client sites.
        </p>
      </div>
    </section>
  );
}
