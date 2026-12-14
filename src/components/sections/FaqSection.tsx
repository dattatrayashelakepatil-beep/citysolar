import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { FAQ_ITEMS } from '../../data/faqs';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faqs"
      aria-labelledby="faq-heading"
      className="surface-porcelain py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono-tech text-xs tracking-[0.16em] text-[#536373] uppercase">
              09. Technical Clarity
            </p>
            <h2
              id="faq-heading"
              className="font-display mt-3 text-[clamp(2rem,3.4vw,3rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#14263A]"
            >
              Frequently asked questions.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#536373]/80">
              Straightforward answers on how solar generation works, installation logistics,
              battery storage decisions, and maintenance expectations.
            </p>
          </div>

          <div className="divide-y divide-[#14263A]/12 border-y border-[#14263A]/12 lg:col-span-8">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => toggle(item.id)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="flex min-h-[60px] w-full items-center justify-between gap-6 py-5 text-left transition-colors hover:text-[#F0643B]"
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-mono-tech text-xs text-[#536373]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-display text-base font-medium text-[#14263A] sm:text-lg">
                        {item.question}
                      </span>
                    </span>
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#14263A]/15 text-[#14263A]"
                      aria-hidden="true"
                    >
                      {isOpen ? (
                        <Minus className="h-3.5 w-3.5" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div
                      id={panelId}
                      className="pb-6 pl-8 pr-4 text-sm leading-relaxed text-[#536373]/85 sm:pl-10 sm:text-[15px]"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
