import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMPANY_CONFIG } from '../../config/company';
import { ArchitecturalImage } from '../ui/ArchitecturalImage';
import { useReducedMotion } from '../../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const JOURNEY_STEPS = [
  {
    number: '01',
    title: 'Assessment',
    summary:
      'We evaluate electricity usage patterns, roof geometry, structural capacity, shading profiles, and switchboard readiness.',
    detail: 'Site survey · Tariff audit · Shading analysis',
  },
  {
    number: '02',
    title: 'System Design',
    summary:
      'Our engineers model an appropriate photovoltaic and optional storage configuration aligned with your architectural roofline.',
    detail: 'Array layout · Yield modelling · Written proposal',
  },
  {
    number: '03',
    title: 'Installation',
    summary:
      'Licensed teams carry out precision racking, panel mounting, concealed cabling, electrical connections, and safety isolation.',
    detail: 'Precision mounting · Electrical integration · Safety checks',
  },
  {
    number: '04',
    title: 'Activation',
    summary:
      'We test and commission the installation, coordinate grid-connection sign-off, and walk you through live energy monitoring.',
    detail: 'Commissioning · Monitoring handover · Ongoing support',
  },
];

export function InstallationJourneySection() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;
    const cards = containerRef.current.querySelectorAll('[data-journey-step]');
    const anim = gsap.fromTo(
      cards,
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.55,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 78%',
          once: true,
        },
      },
    );
    return () => {
      anim.kill();
    };
  }, [reducedMotion]);

  return (
    <section
      id="journey"
      aria-labelledby="journey-heading"
      className="surface-midnight py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="font-mono-tech text-xs tracking-[0.18em] text-[#F3C969] uppercase">
              05. Installation Journey
            </p>
            <h2
              id="journey-heading"
              className="font-display mt-3 text-[clamp(2rem,3.8vw,3.4rem)] font-medium leading-[1.06] tracking-[-0.025em] text-[#FFFFFF]"
            >
              From rooftop survey to live power.
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#D7DFE5]/85 sm:text-base">
              A disciplined four-stage engineering workflow designed to eliminate guesswork, from
              initial structural review through final grid commissioning.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden border border-white/15">
              <ArchitecturalImage
                src={COMPANY_CONFIG.media.installationCraft}
                alt="Precision solar installation engineering on a modern roof"
                aspectClassName="aspect-[16/9]"
              />
            </div>
          </div>
        </div>

        <div
          ref={containerRef}
          className="mt-14 grid grid-cols-1 divide-y divide-white/12 border-y border-white/12 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
        >
          {JOURNEY_STEPS.map((step) => (
            <div
              key={step.number}
              data-journey-step
              className="flex flex-col justify-between py-8 sm:px-6 lg:first:pl-0 lg:last:pr-0"
            >
              <div>
                <span className="font-display text-4xl font-medium text-[#F0643B]">
                  {step.number}
                </span>
                <h3 className="font-display mt-4 text-xl font-medium text-[#FFFFFF]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#D7DFE5]/80">
                  {step.summary}
                </p>
              </div>
              <p className="mt-6 font-mono-tech text-[11px] text-[#F3C969]/85">
                {step.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
