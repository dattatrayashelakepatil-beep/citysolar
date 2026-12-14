import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SOLAR_FLOW_STAGES } from '../../data/solarFlow';
import { SolarEnergyFlowScene } from '../3d/SolarEnergyFlowScene';
import { useReducedMotion } from '../../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function HowSolarWorksSection() {
  const [activeStage, setActiveStage] = useState(0);
  const [manualOverride, setManualOverride] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top center',
      end: 'bottom center',
      onUpdate: (self) => {
        if (manualOverride) return;
        const idx = Math.min(
          SOLAR_FLOW_STAGES.length - 1,
          Math.floor(self.progress * SOLAR_FLOW_STAGES.length),
        );
        setActiveStage(idx);
      },
    });

    return () => {
      trigger.kill();
    };
  }, [reducedMotion, manualOverride]);

  const currentStage = SOLAR_FLOW_STAGES[activeStage] ?? SOLAR_FLOW_STAGES[0];

  const handleSelectStage = (idx: number) => {
    setManualOverride(true);
    setActiveStage(idx);
  };

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      aria-labelledby="how-solar-heading"
      className="surface-obsidian py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-xs tracking-[0.16em] text-[#E9A943] uppercase">
              02. System Architecture
            </p>
            <h2
              id="how-solar-heading"
              className="font-display mt-3 text-[clamp(2rem,3.6vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#FFFFFF]"
            >
              How solar powers your world.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#A6ACA7]">
            Follow daylight as it converts into clean, usable building electricity—and
            select any stage or 3D component to inspect its role in the energy circuit.
          </p>
        </div>

        {/* Interactive Split: 3D Architectural Energy Flow + Synchronized 6-Stage Rail */}
        <div className="mt-14 grid grid-cols-1 gap-8 border border-white/12 bg-[#141917] lg:grid-cols-12">
          {/* 3D Interactive Diorama */}
          <div className="flex flex-col lg:col-span-7">
            <div className="min-h-[420px] flex-1 lg:min-h-[540px]">
              <SolarEnergyFlowScene
                activeStage={activeStage}
                onSelectStage={handleSelectStage}
              />
            </div>
            {/* Active Stage Readout Strip */}
            <div className="border-t border-white/10 bg-[#101412] px-6 py-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="font-mono-tech text-xs text-[#E9A943]">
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
                    className="min-h-[36px] border border-white/15 px-3 py-1 font-mono-tech text-xs text-[#F5F4EF] transition-colors hover:border-[#E9A943]"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectStage((activeStage + 1) % SOLAR_FLOW_STAGES.length)
                    }
                    className="min-h-[36px] border border-[#E9A943] bg-[#E9A943] px-3 py-1 font-mono-tech text-xs font-medium text-[#101412] transition-colors hover:bg-[#f0b95d]"
                  >
                    Next Stage
                  </button>
                </div>
              </div>
              <h3 className="font-display mt-2.5 text-xl font-semibold text-[#FFFFFF]">
                {currentStage.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#F5F4EF]/85">
                {currentStage.explanation}
              </p>
              <p className="mt-2 font-mono-tech text-xs text-[#829186]">
                {currentStage.technicalNote}
              </p>
            </div>
          </div>

          {/* 6-Stage Interactive Selector List */}
          <div className="flex flex-col justify-between border-t border-white/10 p-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:p-8">
            <div role="tablist" aria-label="Solar energy conversion stages" className="divide-y divide-white/10">
              {SOLAR_FLOW_STAGES.map((stage) => {
                const isActive = stage.index === activeStage;
                return (
                  <button
                    key={stage.code}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectStage(stage.index)}
                    className={`group flex w-full items-start gap-4 py-4 text-left transition-colors ${
                      isActive ? 'text-[#FFFFFF]' : 'text-[#A6ACA7] hover:text-[#F5F4EF]'
                    }`}
                  >
                    <span
                      className={`font-mono-tech mt-0.5 text-xs ${
                        isActive ? 'text-[#E9A943]' : 'text-[#829186]'
                      }`}
                    >
                      {stage.code}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-medium">
                          {stage.title}
                        </span>
                        {isActive && (
                          <span className="font-mono-tech text-[11px] text-[#E9A943]">
                            Active
                          </span>
                        )}
                      </div>
                      {isActive && (
                        <p className="mt-1.5 text-xs leading-relaxed text-[#F5F4EF]/80">
                          {stage.explanation}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 border-t border-white/10 pt-5 text-xs leading-relaxed text-[#829186]">
              Excess electricity may be stored on-site in a battery bank or exported to the
              utility grid depending on system configuration and applicable local grid regulations.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
