import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SOLAR_FLOW_STAGES } from '../../data/solarFlow';
import { SolarEnergyFlowScene } from '../3d/SolarEnergyFlowScene';
import { SixStageVideoScrub } from '../video/SixStageVideoScrub';
import { useReducedMotion } from '../../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function HowSolarWorksSection() {
  const [activeStage, setActiveStage] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [manualOverride, setManualOverride] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top 20%',
      end: 'bottom 80%',
      scrub: 0.4,
      onUpdate: (self) => {
        if (manualOverride) return;
        const p = Math.min(1, Math.max(0, self.progress));
        setScrollProgress(p);
        const idx = Math.min(
          SOLAR_FLOW_STAGES.length - 1,
          Math.floor(p * SOLAR_FLOW_STAGES.length),
        );
        setActiveStage(idx);
      },
    });

    return () => {
      trigger.kill();
    };
  }, [reducedMotion, manualOverride]);

  const currentStage = SOLAR_FLOW_STAGES[activeStage] ?? SOLAR_FLOW_STAGES[0];

  const handleVideoUnavailable = () => setVideoFailed(true);

  const handleSelectStage = (idx: number) => {
    setManualOverride(true);
    setActiveStage(idx);
    setScrollProgress(idx / (SOLAR_FLOW_STAGES.length - 1));
  };

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      aria-labelledby="how-solar-heading"
      className="surface-midnight py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs tracking-[0.18em] text-[#F3C969] uppercase">
              03. System Architecture
            </p>
            <h2
              id="how-solar-heading"
              className="font-display mt-3 text-[clamp(2rem,3.8vw,3.4rem)] font-medium leading-[1.06] tracking-[-0.025em] text-[#FFFFFF]"
            >
              How solar powers your world.
            </h2>
          </div>
          <div className="flex flex-col items-start gap-2 lg:items-end">
            <p className="max-w-md text-sm leading-relaxed text-[#D7DFE5]/85 lg:text-right">
              Scroll forward or reverse to scrub continuously through the six-stage energy circuit,
              or select any stage to inspect it directly.
            </p>
            {manualOverride && (
              <button
                type="button"
                onClick={() => setManualOverride(false)}
                className="font-mono-tech text-xs text-[#F0643B] underline underline-offset-4"
              >
                Resume continuous scroll sync
              </button>
            )}
          </div>
        </div>

        {/* Continuous Progress Bar */}
        <div className="mt-10 h-[2px] w-full bg-white/12">
          <div
            className="h-full bg-[#F0643B] transition-[width] duration-150"
            style={{ width: `${Math.max(4, scrollProgress * 100)}%` }}
          />
        </div>

        {/* Interactive Split: 3D Energy Flow + 6-Stage Rail */}
        <div className="mt-6 grid grid-cols-1 gap-0 border border-white/15 bg-[#0D1B2A] lg:grid-cols-12">
          {/* 3D Interactive Diorama */}
          <div className="flex flex-col lg:col-span-7">
            <div className="min-h-[420px] flex-1 lg:min-h-[540px]">
              {!reducedMotion && !videoFailed ? (
                <SixStageVideoScrub
                  scrollProgress={scrollProgress}
                  onUnavailable={handleVideoUnavailable}
                />
              ) : (
                <SolarEnergyFlowScene
                  activeStage={activeStage}
                  scrollProgress={scrollProgress}
                  onSelectStage={handleSelectStage}
                />
              )}
            </div>

            {/* Active Stage Readout Strip */}
            <div className="border-t border-white/12 bg-[#14263A] px-6 py-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="font-mono-tech text-xs text-[#F3C969]">
                  Stage {currentStage.code} / 06 · {currentStage.shortLabel}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectStage(
                        (activeStage - 1 + SOLAR_FLOW_STAGES.length) %
                          SOLAR_FLOW_STAGES.length,
                      )
                    }
                    className="min-h-[36px] border border-white/20 px-3 py-1 font-mono-tech text-xs text-[#F5F3ED] transition-colors hover:border-[#F0643B]"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectStage((activeStage + 1) % SOLAR_FLOW_STAGES.length)
                    }
                    className="min-h-[36px] bg-[#F0643B] px-3.5 py-1 font-mono-tech text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#d9542e]"
                  >
                    Next Stage
                  </button>
                </div>
              </div>
              <h3 className="font-display mt-3 text-xl font-medium text-[#FFFFFF]">
                {currentStage.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#D7DFE5]/90">
                {currentStage.explanation}
              </p>
              <p className="mt-2 font-mono-tech text-xs text-[#F3C969]/85">
                {currentStage.technicalNote}
              </p>
            </div>
          </div>

          {/* Synchronized 6-Stage Vertical Rail */}
          <div
            role="tablist"
            aria-label="Solar energy conversion stages"
            className="flex flex-col divide-y divide-white/10 border-t border-white/12 lg:col-span-5 lg:border-l lg:border-t-0"
          >
            {SOLAR_FLOW_STAGES.map((stage, idx) => {
              const isActive = idx === activeStage;
              return (
                <button
                  key={stage.code}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectStage(idx)}
                  className={`flex flex-1 flex-col justify-center border-l-2 px-6 py-5 text-left transition-colors ${
                    isActive
                      ? 'border-[#F0643B] bg-[#14263A]'
                      : 'border-transparent bg-transparent hover:bg-[#14263A]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span
                      className={`font-mono-tech text-xs ${
                        isActive ? 'text-[#F0643B]' : 'text-[#D7DFE5]/55'
                      }`}
                    >
                      {stage.code}
                    </span>
                    <span
                      className={`font-mono-tech text-[11px] uppercase ${
                        isActive ? 'text-[#F3C969]' : 'text-[#D7DFE5]/45'
                      }`}
                    >
                      {stage.shortLabel}
                    </span>
                  </div>
                  <div
                    className={`font-display mt-1.5 text-base font-medium ${
                      isActive ? 'text-[#FFFFFF]' : 'text-[#D7DFE5]/80'
                    }`}
                  >
                    {stage.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
