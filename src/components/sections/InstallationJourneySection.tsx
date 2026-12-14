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
  const lineRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !lineRef.current || !sectionRef.current) return;

    const anim = gsap.fromTo(
      lineRef.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          end: 'center 45%',
          scrub: 0.4,
        },
      },
    );

    return () => {
      anim.scrollTrigger?.kill();
      anim.kill();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="journey"
      aria-labelledby="journey-heading"
      className="surface-obsidian py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono-tech text-xs tracking-[0.16em] text-[#E9A943] uppercase">
              04. Installation Journey
            </p>
            <h2
              id="journey-heading"
              className="font-display mt-3 text-[clamp(2rem,3.6vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#FFFFFF]"
            >
              From rooftop to power.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#A6ACA7] sm:text-base">
              A disciplined four-stage engineering workflow designed to eliminate guesswork—from
              initial roof inspection through final system commissioning.
            </p>
          </div>
          <div className="overflow-hidden border border-white/10 lg:col-span-5">
            <ArchitecturalImage
              src={COMPANY_CONFIG.media.installationCraft}
              alt="Precision dark anodized solar racking and monocrystalline modules over a standing-seam metal roof"
              className="h-52 w-full object-cover"
            />
          </div>
        </div>

        {/* Horizontal Progress Line (Desktop) */}
        <div className="relative mt-16 hidden lg:block">
          <div className="h-[1px] w-full bg-white/15" aria-hidden="true" />
          <div
            ref={lineRef}
            className="absolute inset-y-0 left-0 h-[1.5px] w-full origin-left bg-[#E9A943]"
            aria-hidden="true"
          />
        </div>

        {/* 4 Stages: Horizontal Grid on Desktop, Vertical Connected Timeline on Mobile */}
        <ol className="mt-10 grid grid-cols-1 gap-10 border-l border-white/15 pl-6 lg:mt-10 lg:grid-cols-4 lg:gap-8 lg:border-l-0 lg:pl-0">
          {JOURNEY_STEPS.map((step) => (
            <li key={step.number} className="relative flex flex-col justify-between">
              <div>
                <div className="font-display tabular-nums-strict text-4xl font-semibold text-[#E9A943] lg:text-5xl">
                  {step.number}
                </div>
                <h3 className="font-display mt-4 text-xl font-semibold text-[#FFFFFF]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A6ACA7]">
                  {step.summary}
                </p>
              </div>
              <p className="mt-6 border-t border-white/10 pt-4 font-mono-tech text-[11px] text-[#829186]">
                {step.detail}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
