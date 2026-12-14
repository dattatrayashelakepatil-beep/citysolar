import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SOLAR_FLOW_STAGES } from '../../data/solarFlow';
import { SolarEnergyFlowScene } from '../3d/SolarEnergyFlowScene';
import { SixStageVideoScrub } from '../video/SixStageVideoScrub';
import { useReducedMotion } from '../../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const STAGE_COUNT = SOLAR_FLOW_STAGES.length;

export function HowSolarWorksSection() {
  const [activeStage, setActiveStage] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const stageRef = useRef(0);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !gridRef.current) return;

    const grid = gridRef.current;
    // On phones the floating quote bar covers the bottom ~64px, so the grid
    // must clear that too before it is safe to pin.
    const bottomInset = window.innerWidth < 1024 ? 64 : 0;
    const canPin = grid.offsetHeight <= window.innerHeight - 92 - bottomInset;

    // A single scroll source drives everything: the video scrub, the stage rail
    // and the readout. The grid pins only when it fully fits, otherwise the
    // stages advance as the grid passes through the viewport.
    const trigger = ScrollTrigger.create({
      trigger: grid,
      start: canPin ? 'top 84px' : 'top 75%',
      end: canPin
        ? () => `+=${window.innerWidth < 768 ? 1600 : 2400}`
        : 'bottom 25%',
      pin: canPin,
      pinSpacing: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = Math.min(1, Math.max(0, self.progress));
        progressRef.current = p;
        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${Math.max(2, p * 100)}%`;
        }
        const idx = Math.min(STAGE_COUNT - 1, Math.floor(p * STAGE_COUNT));
        if (idx !== stageRef.current) {
          stageRef.current = idx;
          setActiveStage(idx);
        }
      },
    });

    triggerRef.current = trigger;

    return () => {
      trigger.kill();
      triggerRef.current = null;
    };
  }, [reducedMotion]);

  const currentStage = SOLAR_FLOW_STAGES[activeStage] ?? SOLAR_FLOW_STAGES[0];

  const handleVideoUnavailable = () => setVideoFailed(true);

  const handleSelectStage = (idx: number) => {
    const clamped = Math.min(STAGE_COUNT - 1, Math.max(0, idx));
    setActiveStage(clamped);
    stageRef.current = clamped;
    // Centre of the matching sixth of the scroll range, so the video frame
    // showing that stage is exactly on screen.
    const p = (clamped + 0.5) / STAGE_COUNT;
    progressRef.current = p;
    if (progressBarRef.current) {
      progressBarRef.current.style.width = `${Math.max(2, p * 100)}%`;
    }

    const trigger = triggerRef.current;
    if (trigger) {
      const target = trigger.start + p * (trigger.end - trigger.start);
      window.scrollTo({ top: target + 2, behavior: 'smooth' });
    }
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
              Keep scrolling once the full visualization is on screen to move through the six-stage
              energy circuit, or select any stage to jump straight to it.
            </p>
          </div>
        </div>

        {/* Continuous Progress Bar */}
        <div className="mt-10 h-[2px] w-full bg-white/12">
          <div
            ref={progressBarRef}
            className="h-full bg-[#F0643B]"
            style={{ width: '2%' }}
          />
        </div>

        {/* Pinned Interactive Split: Video Scrub + 6-Stage Rail */}
        <div
          ref={gridRef}
          className="mt-6 grid grid-cols-1 gap-0 border border-white/15 bg-[#0D1B2A] lg:max-h-[calc(100svh-100px)] lg:grid-cols-12"
        >
          {/* Scrubbed Video / 3D Fallback */}
          <div className="flex min-h-0 flex-col lg:col-span-7">
            <div className="h-[24vh] min-h-[180px] flex-1 lg:h-auto lg:min-h-0">
              {!reducedMotion && !videoFailed ? (
                <SixStageVideoScrub
                  progressRef={progressRef}
                  onUnavailable={handleVideoUnavailable}
                />
              ) : (
                <SolarEnergyFlowScene
                  activeStage={activeStage}
                  scrollProgress={activeStage / (STAGE_COUNT - 1)}
                  onSelectStage={handleSelectStage}
                />
              )}
            </div>

            {/* Active Stage Readout Strip */}
            <div className="border-t border-white/12 bg-[#14263A] px-5 py-4 lg:px-6 lg:py-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="font-mono-tech text-xs text-[#F3C969]">
                  Stage {currentStage.code} / 06 · {currentStage.shortLabel}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectStage(
                        (activeStage - 1 + STAGE_COUNT) % STAGE_COUNT,
                      )
                    }
                    className="min-h-[32px] border border-white/20 px-3 py-1 font-mono-tech text-xs text-[#F5F3ED] transition-colors hover:border-[#F0643B] lg:min-h-[36px]"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectStage((activeStage + 1) % STAGE_COUNT)
                    }
                    className="min-h-[32px] bg-[#F0643B] px-3.5 py-1 font-mono-tech text-xs font-medium text-[#FFFFFF] transition-colors hover:bg-[#d9542e] lg:min-h-[36px]"
                  >
                    Next Stage
                  </button>
                </div>
              </div>
              <h3 className="font-display mt-2 text-lg font-medium text-[#FFFFFF] lg:mt-3 lg:text-xl">
                {currentStage.title}
              </h3>
              <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#D7DFE5]/90 lg:mt-2 lg:line-clamp-none">
                {currentStage.explanation}
              </p>
              <p className="mt-1.5 hidden font-mono-tech text-xs text-[#F3C969]/85 lg:mt-2 lg:block">
                {currentStage.technicalNote}
              </p>
            </div>
          </div>

          {/* Synchronized 6-Stage Vertical Rail */}
          <div
            role="tablist"
            aria-label="Solar energy conversion stages"
            className="grid grid-cols-2 border-t border-white/12 lg:col-span-5 lg:flex lg:flex-col lg:border-l lg:border-t-0"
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
                  className={`flex flex-1 flex-col justify-center border-l-2 border-t border-t-white/10 px-3 py-2 text-left transition-colors lg:border-t-0 lg:border-l-white/10 lg:px-6 lg:py-5 ${
                    isActive
                      ? 'border-l-[#F0643B] bg-[#14263A] lg:border-l-[#F0643B]'
                      : 'border-l-transparent bg-transparent hover:bg-[#14263A]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 lg:gap-4">
                    <span
                      className={`font-mono-tech text-[11px] lg:text-xs ${
                        isActive ? 'text-[#F0643B]' : 'text-[#D7DFE5]/55'
                      }`}
                    >
                      {stage.code}
                    </span>
                    <span
                      className={`hidden font-mono-tech text-[11px] uppercase sm:inline ${
                        isActive ? 'text-[#F3C969]' : 'text-[#D7DFE5]/45'
                      }`}
                    >
                      {stage.shortLabel}
                    </span>
                  </div>
                  <div
                    className={`font-display mt-1 text-sm font-medium lg:mt-1.5 lg:text-base ${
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
