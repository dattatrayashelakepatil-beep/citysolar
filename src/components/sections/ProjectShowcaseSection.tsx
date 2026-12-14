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
      className="surface-porcelain py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs tracking-[0.18em] text-[#F0643B] uppercase">
              06. Project Architecture
            </p>
            <h2
              id="projects-heading"
              className="font-display mt-3 text-[clamp(2rem,3.8vw,3.4rem)] font-medium leading-[1.06] tracking-[-0.025em] text-[#14263A]"
            >
              Built for real rooftops and real loads.
            </h2>
          </div>
          <Link
            to="/projects"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#14263A] whitespace-nowrap transition-colors hover:text-[#F0643B]"
          >
            <span>Explore all projects</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Asymmetrical Featured Project + Indexed Archetype Stack */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <article className="group flex flex-col border border-[#D7DFE5] bg-[#FFFFFF] lg:col-span-7">
            <div className="overflow-hidden">
              <ArchitecturalImage
                src={featured.image}
                alt={featured.title}
                aspectClassName="aspect-[16/10]"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-8 sm:p-10">
              <div>
                <p className="font-mono-tech text-xs text-[#F0643B] uppercase">
                  {featured.categoryLabel} · {featured.statusLabel}
                </p>
                <h3 className="font-display mt-3 text-2xl font-medium text-[#14263A] sm:text-3xl">
                  {featured.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-[#536373] sm:text-base">
                  {featured.shortDescription}
                </p>

                <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-[#D7DFE5] pt-5 sm:grid-cols-2">
                  <div>
                    <dt className="font-mono-tech text-[11px] text-[#536373] uppercase">
                      Capacity Class
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#14263A]">
                      {featured.capacityLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono-tech text-[11px] text-[#536373] uppercase">
                      Roof Architecture
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#14263A]">
                      {featured.roofArchitecture}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8">
                <Link
                  to={`/projects/${featured.slug}`}
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#14263A] transition-colors hover:text-[#F0643B]"
                >
                  <span>View engineering brief</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>

          {/* Right Indexed Supporting Archetypes */}
          <div className="flex flex-col divide-y divide-[#D7DFE5] border border-[#D7DFE5] bg-[#FFFFFF] lg:col-span-5">
            {supporting.map((project, idx) => (
              <article
                key={project.slug}
                className="flex flex-1 flex-col justify-between p-6 sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-xs text-[#F0643B]">
                      0{idx + 2} · {project.categoryLabel}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#536373]">
                      {project.capacityLabel}
                    </span>
                  </div>
                  <h3 className="font-display mt-2.5 text-xl font-medium text-[#14263A]">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#536373] sm:text-sm">
                    {project.shortDescription}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#D7DFE5]/70 pt-3">
                  <span className="font-mono-tech text-[11px] text-[#536373]">
                    {project.mapRegion.zoneLabel}
                  </span>
                  <Link
                    to={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14263A] transition-colors hover:text-[#F0643B]"
                  >
                    <span>Inspect</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>

        <p className="mt-6 font-mono-tech text-[11px] text-[#536373]">
          Note: Displayed architectural case profiles illustrate CITY SOLAR engineering archetypes across property sectors and do not represent fabricated installation photographs or unverified client sites.
        </p>
      </div>
    </section>
  );
}
