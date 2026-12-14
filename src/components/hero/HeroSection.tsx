import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import {
  ArchitecturalHeroScene,
  type HeroHotspotId,
} from '../3d/ArchitecturalHeroScene';
import { HERO_HOTSPOTS } from '../../data/solarFlow';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { HeroVideo } from './HeroVideo';

export function HeroSection() {
  const [activeHotspot, setActiveHotspot] = useState<HeroHotspotId>('overview');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);
  const reducedMotion = useReducedMotion();
  const useVideo = !reducedMotion && !videoFailed;

  useEffect(() => {
    const onScroll = () => {
      const progress = Math.min(1, Math.max(0, window.scrollY / 680));
      setScrollProgress(progress);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const selectedDetail = HERO_HOTSPOTS.find((h) => h.id === activeHotspot);

  return (
    <section
      aria-label="CITY SOLAR architectural introduction"
      className="relative flex min-h-[760px] h-[100svh] max-h-[980px] w-full flex-col justify-between overflow-hidden bg-[#14263A] text-[#F5F3ED]"
    >
      {/* Cinematic drone footage, with the interactive 3D scene as fallback */}
      {useVideo ? (
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform: `translate3d(0, ${scrollProgress * 56}px, 0) scale(${1.04 + scrollProgress * 0.04})`,
          }}
        >
          <HeroVideo onUnavailable={() => setVideoFailed(true)} />
        </div>
      ) : (
        <ArchitecturalHeroScene
          activeHotspot={activeHotspot}
          onSelectHotspot={setActiveHotspot}
          scrollProgress={scrollProgress}
        />
      )}

      {/* Contrast scrims keeping editorial typography crisp */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0D1B2A]/94 via-[#14263A]/62 to-[#14263A]/10"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0D1B2A]/92 via-[#14263A]/45 to-transparent"
        aria-hidden="true"
      />

      {/* Top Spacer for Header */}
      <div className="h-[72px] shrink-0" aria-hidden="true" />

      {/* Main Editorial Hero Copy */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-1 items-center px-6 py-10 lg:px-10">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="inline-block h-[2px] w-8 bg-[#F0643B]" aria-hidden="true" />
            <p className="font-mono-tech text-xs font-medium tracking-[0.2em] text-[#F3C969] uppercase">
              CITY SOLAR · The Intelligence of Energy
            </p>
          </div>

          <h1 className="font-display mt-6 text-[clamp(2.75rem,5.6vw,5rem)] font-medium leading-[1.01] tracking-[-0.03em] text-[#FFFFFF]">
            ENERGY,
            <br />
            REIMAGINED.
          </h1>

          <p className="mt-6 max-w-lg text-base leading-relaxed text-[#F5F3ED]/88 sm:text-lg">
            Intelligent solar solutions designed for modern homes and businesses.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#solutions"
              className="inline-flex min-h-[48px] items-center gap-2.5 bg-[#F0643B] px-6 py-3 text-xs font-semibold tracking-wider text-[#FFFFFF] uppercase whitespace-nowrap transition-colors hover:bg-[#d9542e]"
            >
              Explore Solutions
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link
              to="/contact"
              className="inline-flex min-h-[48px] items-center gap-2.5 border border-[#D7DFE5]/40 bg-[#14263A]/75 px-6 py-3 text-xs font-semibold tracking-wider text-[#FFFFFF] uppercase whitespace-nowrap transition-colors hover:border-[#FFFFFF] hover:bg-[#14263A]"
            >
              Get a Solar Assessment
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Architectural Inspection Bar */}
      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-6 pb-6 lg:px-10 lg:pb-8">
        <div className="flex flex-col gap-4 border-t border-white/15 pt-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-3">
            {useVideo ? (
              <p className="flex max-w-xl items-center gap-3 font-mono-tech text-xs leading-relaxed tracking-wide text-[#D7DFE5]/85">
                <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#F0643B]" aria-hidden="true" />
                Rooftop photovoltaic array · aerial site capture
              </p>
            ) : (
              <>
                <div
                  role="group"
                  aria-label="Inspect architectural solar components"
                  className="flex flex-wrap items-center gap-2"
                >
                  {(
                    [
                      { id: 'overview', label: 'Microgrid Overview' },
                      { id: 'panels', label: 'Rooftop Arrays' },
                      { id: 'inverter', label: 'Hybrid Inverter' },
                      { id: 'battery', label: 'Battery Storage' },
                    ] as const
                  ).map((item) => {
                    const active = activeHotspot === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveHotspot(item.id)}
                        aria-pressed={active}
                        className={`min-h-[38px] border px-3.5 py-1.5 font-mono-tech text-xs whitespace-nowrap transition-colors ${
                          active
                            ? 'border-[#F0643B] bg-[#F0643B] font-medium text-[#FFFFFF]'
                            : 'border-white/20 bg-[#14263A]/85 text-[#D7DFE5] hover:border-white/50 hover:text-[#FFFFFF]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                {selectedDetail ? (
                  <p className="max-w-xl text-xs leading-relaxed text-[#D7DFE5]/90">
                    <span className="font-mono-tech mr-2 text-[#F3C969] uppercase">
                      {selectedDetail.role}:
                    </span>
                    {selectedDetail.description}
                  </p>
                ) : (
                  <p className="font-mono-tech text-xs text-[#D7DFE5]/75">
                    Select any component above or click a system in the scene to inspect.
                  </p>
                )}
              </>
            )}
          </div>

          <a
            href="#credibility"
            className="hidden items-center gap-2 font-mono-tech text-xs tracking-wider text-[#D7DFE5]/80 uppercase transition-colors hover:text-[#F3C969] lg:inline-flex"
          >
            Scroll to explore
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
