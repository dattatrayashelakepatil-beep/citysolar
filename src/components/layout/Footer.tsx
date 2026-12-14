import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, X } from 'lucide-react';
import { COMPANY_CONFIG } from '../../config/company';

type LegalDoc = 'privacy' | 'terms' | null;

export function Footer() {
  const [legalModal, setLegalModal] = useState<LegalDoc>(null);

  return (
    <footer className="surface-midnight border-t border-white/12">
      <div className="mx-auto max-w-[1360px] px-6 py-16 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link
              to="/"
              className="font-display inline-flex items-center gap-3 text-lg font-semibold tracking-[0.16em] text-[#FFFFFF]"
            >
              <span className="grid h-4 w-4 grid-cols-2 gap-[2px]" aria-hidden="true">
                <span className="bg-[#F0643B]" />
                <span className="bg-[#F3C969]" />
                <span className="bg-[#FFFFFF]/80" />
                <span className="bg-[#F0643B]" />
              </span>
              {COMPANY_CONFIG.brandName}
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#D7DFE5]/80">
              {COMPANY_CONFIG.description}
            </p>
            <p className="mt-4 font-mono-tech text-xs tracking-wider text-[#F3C969] uppercase">
              {COMPANY_CONFIG.brandMessage}
            </p>

            <div className="mt-7 flex items-center gap-5 text-xs text-[#D7DFE5]/75">
              <a
                href={COMPANY_CONFIG.social.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[#F0643B]"
              >
                LinkedIn <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={COMPANY_CONFIG.social.instagram}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[#F0643B]"
              >
                Instagram <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={COMPANY_CONFIG.social.youtube}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[#F0643B]"
              >
                YouTube <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5">
            <div>
              <h2 className="font-mono-tech text-xs tracking-wider text-[#D7DFE5]/60 uppercase">
                Company
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-[#F5F3ED]/85">
                <li>
                  <Link to="/about" className="transition-colors hover:text-[#F0643B]">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/projects" className="transition-colors hover:text-[#F0643B]">
                    Projects
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="transition-colors hover:text-[#F0643B]">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono-tech text-xs tracking-wider text-[#D7DFE5]/60 uppercase">
                Solar Solutions
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-[#F5F3ED]/85">
                {COMPANY_CONFIG.supportedSectors.residential && (
                  <li>
                    <Link to="/residential" className="transition-colors hover:text-[#F0643B]">
                      Residential
                    </Link>
                  </li>
                )}
                {COMPANY_CONFIG.supportedSectors.commercial && (
                  <li>
                    <Link to="/commercial" className="transition-colors hover:text-[#F0643B]">
                      Commercial
                    </Link>
                  </li>
                )}
                {COMPANY_CONFIG.supportedSectors.industrial && (
                  <li>
                    <Link to="/industrial" className="transition-colors hover:text-[#F0643B]">
                      Industrial
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            <div>
              <h2 className="font-mono-tech text-xs tracking-wider text-[#D7DFE5]/60 uppercase">
                Resources
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-[#F5F3ED]/85">
                <li>
                  <Link to="/technology" className="transition-colors hover:text-[#F0643B]">
                    Solar Technology
                  </Link>
                </li>
                <li>
                  <Link to="/calculator" className="transition-colors hover:text-[#F0643B]">
                    Savings Calculator
                  </Link>
                </li>
                <li>
                  <Link to="/#faqs" className="transition-colors hover:text-[#F0643B]">
                    FAQs
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Contact Details Column */}
          <div className="lg:col-span-3">
            <h2 className="font-mono-tech text-xs tracking-wider text-[#D7DFE5]/60 uppercase">
              Contact
            </h2>
            <dl className="mt-4 space-y-3 text-sm text-[#F5F3ED]/85">
              <div>
                <dt className="text-xs text-[#D7DFE5]/60">Phone</dt>
                <dd className="mt-0.5">{COMPANY_CONFIG.contact.phone}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#D7DFE5]/60">Email</dt>
                <dd className="mt-0.5">
                  <a
                    href={`mailto:${COMPANY_CONFIG.contact.email}`}
                    className="transition-colors hover:text-[#F0643B]"
                  >
                    {COMPANY_CONFIG.contact.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#D7DFE5]/60">Office</dt>
                <dd className="mt-0.5 leading-relaxed text-[#D7DFE5]/75">
                  {COMPANY_CONFIG.contact.address}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#D7DFE5]/60">Business Hours</dt>
                <dd className="mt-0.5 text-[#D7DFE5]/75">
                  {COMPANY_CONFIG.contact.businessHours}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-14 flex flex-col gap-4 border-t border-white/12 pt-8 text-xs text-[#D7DFE5]/65 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {COMPANY_CONFIG.brandName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="transition-colors hover:text-[#FFFFFF]"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="transition-colors hover:text-[#FFFFFF]"
            >
              Terms and Conditions
            </button>
          </div>
        </div>
      </div>

      {/* Accessible Legal Notice Dialog */}
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1B2A]/80 p-4"
        >
          <div className="w-full max-w-lg border border-white/15 bg-[#14263A] p-6 text-[#F5F3ED] sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <h3 id="legal-dialog-title" className="font-display text-xl font-semibold">
                {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close legal notice"
                className="flex h-9 w-9 items-center justify-center border border-white/15 text-[#D7DFE5] hover:text-[#FFFFFF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#D7DFE5]/85">
              {legalModal === 'privacy' ? (
                <>
                  <p>
                    CITY SOLAR collects enquiry details solely for the purpose of conducting
                    solar assessments, preparing technical system quotations, and responding to
                    customer support requests.
                  </p>
                  <p>
                    Calculator estimates run locally in your browser without transmitting personal
                    data unless you choose to submit a consultation request. Replace this notice
                    with your jurisdiction-specific legal policy before commercial launch.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    All savings figures, system sizing outputs, and financial timelines displayed
                    on this website are indicative only and do not constitute binding performance
                    guarantees or financial advice.
                  </p>
                  <p>
                    Final equipment specifications, pricing, grid connection approvals, and
                    warranty terms are confirmed exclusively in a written site-specific CITY SOLAR
                    engineering proposal.
                  </p>
                </>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="bg-[#F0643B] px-5 py-2 text-xs font-semibold text-[#FFFFFF] uppercase tracking-wider"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
