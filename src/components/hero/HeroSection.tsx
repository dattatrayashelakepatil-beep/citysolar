import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import {
  ArchitecturalHeroScene,
  type HeroHotspotId,
} from '../3d/ArchitecturalHeroScene';
import { HERO_HOTSPOTS } from '../../data/solarFlow';

export function HeroSection() {
  const [activeHotspot, setActiveHotspot] = useState<HeroHotspotId>('overview');
  const [scrollProgress, setScrollProgress] = useState(0);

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
      className="relative flex min-h-[760px] h-[100svh] max-h-[980px] w-full flex-col justify-between overflow-hidden bg-[#101412] text-[#F5F4EF]"
    >
      {/* 3D Architectural Residence & Rooftop Solar Viewport */}
      <ArchitecturalHeroScene
        activeHotspot={activeHotspot}
        onSelectHotspot={setActiveHotspot}
        scrollProgress={scrollProgress}
      />

      {/* Measured architectural contrast scrims so editorial type stays >7:1 legible */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101412]/88 via-[#101412]/52 to-[#101412]/15"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#101412]/90 via-[#101412]/40 to-transparent"
        aria-hidden="true"
      />

      {/* Top Spacer for Floating Nav */}
      <div className="h-[72px] shrink-0" aria-hidden="true" />

      {/* Main Editorial Hero Copy */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-1 items-center px-6 py-10 lg:px-10">
        <div className="max-w-2xl">
          <p className="font-mono-tech text-xs font-medium tracking-[0.2em] text-[#E9A943] uppercase">
            The Future of Energy
          </p>

          <h1 className="font-display mt-5 text-[clamp(2.5rem,5.2vw,4.5rem)] font-semibold leading-[1.04] tracking-[-0.025em] text-[#FFFFFF]">
            Power your world.
            <br />
            Power your future.
          </h1>

          <p className="mt-6 max-w-lg text-base leading-relaxed text-[#F5F4EF]/88 sm:text-lg">
            Discover intelligently designed solar solutions that help homes and businesses
            move towards a smarter energy future.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#solutions"
              className="inline-flex min-h-[48px] items-center gap-2.5 bg-[#E9A943] px-6 py-3 text-sm font-semibold text-[#101412] whitespace-nowrap transition-colors hover:bg-[#f0b95d]"
            >
              Explore Solutions
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link
              to="/contact"
              className="inline-flex min-h-[48px] items-center gap-2.5 border border-[#F5F4EF]/35 bg-[#101412]/70 px-6 py-3 text-sm font-medium text-[#F5F4EF] whitespace-nowrap transition-colors hover:border-[#F5F4EF] hover:bg-[#101412]"
            >
              Get a Free Assessment
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Unified Bottom Architectural Inspection Bar (Zero Center Viewport Occlusion) */}
      <div className="relative z-10 mx-auto w-full max-w-[1360px] px-6 pb-6 lg:px-10 lg:pb-8">
        <div className="flex flex-col gap-4 border-t border-white/15 pt-5 lg:flex-row lg:items-end lg:justify-between">
          {/* Interactive 3D Component Selector */}
          <div className="flex flex-col gap-3">
            <div
              role="group"
              aria-label="Inspect architectural solar components"
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: 'overview', label: 'Architecture Overview' },
                  { id: 'panels', label: 'Solar Panels' },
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
                    className={`min-h-[40px] border px-3.5 py-1.5 font-mono-tech text-xs whitespace-nowrap transition-colors ${
                      active
                        ? 'border-[#E9A943] bg-[#E9A943] font-medium text-[#101412]'
                        : 'border-white/20 bg-[#101412]/80 text-[#F5F4EF]/85 hover:border-white/45 hover:text-[#FFFFFF]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {selectedDetail && (
              <div className="max-w-xl border border-white/15 bg-[#101412]/92 px-4 py-3 text-sm">
                <div className="flex items-center gap-2 font-mono-tech text-[11px] text-[#E9A943]">
                  <span>{selectedDetail.role}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#F5F4EF]">{selectedDetail.title}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#F5F4EF]/85">
                  {selectedDetail.description}
                </p>
              </div>
            )}
          </div>

          {/* Minimal Scroll Cue */}
          <a
            href="#credibility"
            className="hidden items-center gap-2 font-mono-tech text-xs tracking-[0.14em] text-[#A6ACA7] uppercase transition-colors hover:text-[#F5F4EF] lg:inline-flex"
          >
            Scroll to explore
            <ArrowDown className="h-3.5 w-3.5 text-[#E9A943]" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
