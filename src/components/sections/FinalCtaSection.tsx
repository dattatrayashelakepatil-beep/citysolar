import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { COMPANY_CONFIG } from '../../config/company';
import { ArchitecturalImage } from '../ui/ArchitecturalImage';

export function FinalCtaSection() {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="relative overflow-hidden bg-[#101412] py-28 text-[#F5F4EF] lg:py-36"
    >
      <div className="absolute inset-0">
        <ArchitecturalImage
          src={COMPANY_CONFIG.media.twilightCta}
          alt="Contemporary dark concrete and glass residence with rooftop solar panels at twilight"
          className="h-full w-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#101412]/92 via-[#101412]/76 to-[#101412]/48"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="font-mono-tech text-xs tracking-[0.18em] text-[#E9A943] uppercase">
            Start Your Assessment
          </p>
          <h2
            id="final-cta-heading"
            className="font-display mt-4 text-[clamp(2.25rem,4.5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.025em] text-[#FFFFFF]"
          >
            Let’s power something better.
          </h2>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-[#F5F4EF]/85 sm:text-lg">
            Take the first step towards smarter energy. Speak with our engineering team
            for a site-specific solar assessment.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              to="/calculator"
              className="inline-flex min-h-[48px] items-center gap-2.5 bg-[#E9A943] px-7 py-3.5 text-sm font-semibold text-[#101412] whitespace-nowrap transition-colors hover:bg-[#f0b95d]"
            >
              Get Your Solar Assessment
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex min-h-[48px] items-center gap-2.5 border border-[#F5F4EF]/35 bg-[#101412]/70 px-7 py-3.5 text-sm font-medium text-[#F5F4EF] whitespace-nowrap transition-colors hover:border-[#F5F4EF] hover:bg-[#101412]"
            >
              Contact Our Team
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
