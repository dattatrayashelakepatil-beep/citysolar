import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CUSTOMER_EXPERIENCES } from '../../data/testimonials';

export function TestimonialsSection() {
  const [index, setIndex] = useState(0);
  const current = CUSTOMER_EXPERIENCES[index];

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + CUSTOMER_EXPERIENCES.length) % CUSTOMER_EXPERIENCES.length);
  };
  const handleNext = () => {
    setIndex((prev) => (prev + 1) % CUSTOMER_EXPERIENCES.length);
  };

  return (
    <section
      id="experiences"
      aria-labelledby="testimonials-heading"
      className="surface-midnight border-y border-white/10 py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono-tech text-xs tracking-[0.16em] text-[#F0643B] uppercase">
              08. Customer Experiences
            </p>
            <h2
              id="testimonials-heading"
              className="font-display mt-3 text-[clamp(1.85rem,3.2vw,2.75rem)] font-semibold tracking-[-0.02em] text-[#FFFFFF]"
            >
              Measured by client outcomes.
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs text-[#536373]">
              0{index + 1} / 0{CUSTOMER_EXPERIENCES.length}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous customer experience"
              className="inline-flex h-11 w-11 items-center justify-center border border-white/20 text-[#F5F3ED] transition-colors hover:border-[#F0643B] hover:text-[#F0643B]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next customer experience"
              className="inline-flex h-11 w-11 items-center justify-center border border-white/20 text-[#F5F3ED] transition-colors hover:border-[#F0643B] hover:text-[#F0643B]"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 border-t border-white/12 pt-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono-tech text-xs text-[#F0643B]">
              {current.category}
            </p>
            <h3 className="font-display mt-2 text-lg font-semibold text-[#FFFFFF]">
              {current.customerName}
            </h3>
            <p className="mt-1 text-sm text-[#D7DFE5]">{current.location}</p>
            <p className="mt-4 font-mono-tech text-xs text-[#536373]">
              {current.systemScope}
            </p>
          </div>

          <div className="lg:col-span-8">
            <blockquote className="font-display text-xl leading-relaxed font-normal text-[#F5F3ED] sm:text-2xl lg:text-[26px] lg:leading-[1.42]">
              “{current.quote}”
            </blockquote>
            <p className="mt-6 font-mono-tech text-[11px] text-[#536373]">
              Verification policy: CITY SOLAR does not publish fictional or AI-generated testimonials. Verified client endorsements replace these slots as permissions are logged.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
