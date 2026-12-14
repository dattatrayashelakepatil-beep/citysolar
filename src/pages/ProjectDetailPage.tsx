import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SOLAR_PROJECTS } from '../data/projects';
import { ArchitecturalImage } from '../components/ui/ArchitecturalImage';
import { usePageSeo } from '../hooks/usePageSeo';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const project = SOLAR_PROJECTS.find((p) => p.slug === slug) ?? SOLAR_PROJECTS[0];

  usePageSeo(
    project.title,
    project.shortDescription,
    `/projects/${project.slug}`,
  );

  return (
    <div className="surface-porcelain">
      <section className="surface-midnight border-b border-white/10 py-16 lg:py-24">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 font-mono-tech text-xs text-[#D7DFE5] transition-colors hover:text-[#F0643B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to all projects
          </Link>

          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono-tech text-xs text-[#F0643B]">
                {project.categoryLabel} · {project.statusLabel}
              </p>
              <h1 className="font-display mt-3 text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-[#FFFFFF]">
                {project.title}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#D7DFE5]">
                {project.overview}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 border border-white/12 bg-[#0D1B2A] p-6 lg:col-span-5">
              {project.deliverables.map((item) => (
                <div key={item.label}>
                  <p className="font-mono-tech text-[11px] text-[#536373]">
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#FFFFFF]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <div className="overflow-hidden border border-[#14263A]/12">
            <ArchitecturalImage
              src={project.image}
              alt={project.title}
              loading="eager"
              className="h-[340px] w-full object-cover sm:h-[480px]"
            />
          </div>

          <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-7">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#14263A]">
                  Site & architectural considerations
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#536373]/85">
                  {project.challenge}
                </p>
              </div>
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#14263A]">
                  CITY SOLAR engineering approach
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#536373]/85">
                  {project.engineeringApproach}
                </p>
              </div>
            </div>

            <div className="border border-[#14263A]/12 bg-[#FFFFFF] p-8 lg:col-span-5">
              <h2 className="font-mono-tech text-xs text-[#536373] uppercase">
                System Specification Scope
              </h2>
              <ul className="mt-5 divide-y divide-[#14263A]/10">
                {project.systemComponents.map((comp) => (
                  <li key={comp} className="py-3.5 text-sm font-medium text-[#14263A]">
                    {comp}
                  </li>
                ))}
              </ul>

              <div className="mt-8 border-t border-[#14263A]/10 pt-6">
                <Link
                  to="/contact"
                  state={{
                    propertyType: project.category,
                    preferredService: `${project.categoryLabel} Assessment`,
                  }}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#F0643B] px-6 py-3 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#d9542e]"
                >
                  Request a Similar System Assessment
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
