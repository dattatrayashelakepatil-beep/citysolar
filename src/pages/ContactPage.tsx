import { useLocation } from 'react-router-dom';
import { COMPANY_CONFIG } from '../config/company';
import type { PropertySector } from '../config/calculatorConfig';
import { EnquiryForm } from '../components/forms/EnquiryForm';
import { usePageSeo } from '../hooks/usePageSeo';

interface ContactLocationState {
  propertyType?: PropertySector;
  city?: string;
  preferredService?: string;
  calculatorSummary?: string;
}

export function ContactPage() {
  usePageSeo(
    'Contact & Solar Assessment',
    'Request a residential, commercial, or industrial solar installation assessment from the CITY SOLAR engineering team.',
    '/contact',
  );

  const location = useLocation();
  const state = (location.state as ContactLocationState | null) ?? {};

  return (
    <div>
      <section className="surface-midnight border-b border-white/10 py-20 lg:py-24">
        <div className="mx-auto max-w-[1360px] px-6 lg:px-10">
          <p className="font-mono-tech text-xs tracking-[0.18em] text-[#F0643B] uppercase">
            Contact CITY SOLAR
          </p>
          <h1 className="font-display mt-4 max-w-3xl text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.025em] text-[#FFFFFF]">
            Start your solar assessment.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#D7DFE5]">
            Share your property type, location, and energy goals. Our team reviews every
            enquiry individually—no automated pressure calls.
          </p>
        </div>
      </section>

      <section className="surface-porcelain py-16 lg:py-24">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:px-10">
          {/* Left: Structured Contact Information */}
          <div className="space-y-8 lg:col-span-4">
            <div className="border border-[#14263A]/12 bg-[#FFFFFF] p-8">
              <h2 className="font-display text-xl font-semibold text-[#14263A]">
                Direct contact details
              </h2>
              <dl className="mt-6 space-y-5 text-sm">
                <div>
                  <dt className="font-mono-tech text-xs text-[#536373]">Phone</dt>
                  <dd className="mt-1 font-medium text-[#14263A]">
                    {COMPANY_CONFIG.contact.phone}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-tech text-xs text-[#536373]">Email</dt>
                  <dd className="mt-1 font-medium text-[#14263A]">
                    <a
                      href={`mailto:${COMPANY_CONFIG.contact.email}`}
                      className="underline decoration-[#F0643B] underline-offset-4"
                    >
                      {COMPANY_CONFIG.contact.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-tech text-xs text-[#536373]">Office Address</dt>
                  <dd className="mt-1 text-[#536373]/85">
                    {COMPANY_CONFIG.contact.address}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-tech text-xs text-[#536373]">Business Hours</dt>
                  <dd className="mt-1 text-[#536373]/85">
                    {COMPANY_CONFIG.contact.businessHours}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="border border-[#14263A]/12 bg-[#14263A] p-8 text-[#F5F3ED]">
              <h3 className="font-mono-tech text-xs text-[#F0643B] uppercase">
                What happens next
              </h3>
              <ol className="mt-4 space-y-3 text-sm text-[#D7DFE5]">
                <li>01. Preliminary satellite roof & shading review</li>
                <li>02. Clarification of electricity tariff & load profile</li>
                <li>03. Written, itemised hardware & installation proposal</li>
              </ol>
            </div>
          </div>

          {/* Right: Validated Enquiry Form */}
          <div className="border border-[#14263A]/12 bg-[#FFFFFF] p-8 sm:p-10 lg:col-span-8">
            <h2 className="font-display text-2xl font-semibold text-[#14263A]">
              Project enquiry form
            </h2>
            <p className="mt-2 text-sm text-[#536373]/75">
              Fields marked with * are required to prepare an accurate initial response.
            </p>
            <div className="mt-8">
              <EnquiryForm
                defaultPropertyType={state.propertyType ?? 'residential'}
                defaultCity={state.city ?? ''}
                defaultService={
                  state.preferredService ?? 'Residential Solar & Storage Assessment'
                }
                calculatorSummary={state.calculatorSummary ?? ''}
                theme="light"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
