import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Copy, Mail } from 'lucide-react';
import type { PropertySector } from '../../config/calculatorConfig';
import {
  validateEnquiryForm,
  type EnquiryFormData,
  type EnquiryValidationErrors,
} from '../../utils/enquiryValidation';
import {
  submitEnquiry,
  type EnquirySubmissionResult,
} from '../../services/enquiryService';

interface EnquiryFormProps {
  defaultPropertyType?: PropertySector;
  defaultService?: string;
  defaultCity?: string;
  calculatorSummary?: string;
  theme?: 'light' | 'dark';
}

const SERVICE_OPTIONS = [
  'Residential Solar & Storage Assessment',
  'Commercial Rooftop Solar Assessment',
  'Industrial Solar Infrastructure Engineering',
  'Battery Storage Retrofit Enquiry',
  'General Technical Consultation',
];

export function EnquiryForm({
  defaultPropertyType = 'residential',
  defaultService = SERVICE_OPTIONS[0],
  defaultCity = '',
  calculatorSummary = '',
  theme = 'light',
}: EnquiryFormProps) {
  const [formData, setFormData] = useState<EnquiryFormData>({
    fullName: '',
    phone: '',
    email: '',
    propertyType: defaultPropertyType,
    city: defaultCity,
    preferredService: defaultService,
    message: '',
    calculatorSummary,
  });
  const [errors, setErrors] = useState<EnquiryValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<EnquirySubmissionResult | null>(null);
  const [copied, setCopied] = useState(false);

  const isDark = theme === 'dark';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateEnquiryForm(formData);
    setErrors(validation.errors);
    if (!validation.isValid) return;

    setSubmitting(true);
    const submission = await submitEnquiry(formData);
    setResult(submission);
    setSubmitting(false);
  };

  const handleCopyBrief = async () => {
    if (!result) return;
    const text = [
      `Reference: ${result.referenceId}`,
      `Name: ${result.payloadPreview.fullName}`,
      `Email: ${result.payloadPreview.email}`,
      `Phone: ${result.payloadPreview.phone}`,
      `Property Type: ${result.payloadPreview.propertyType}`,
      `City: ${result.payloadPreview.city}`,
      `Preferred Service: ${result.payloadPreview.preferredService}`,
      result.payloadPreview.calculatorSummary
        ? `Calculator Summary: ${result.payloadPreview.calculatorSummary}`
        : '',
      `Message: ${result.payloadPreview.message}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const inputClass = isDark
    ? 'mt-1.5 w-full border border-white/20 bg-[#101412] px-4 py-3 text-sm text-[#FFFFFF] placeholder:text-[#829186] focus:border-[#E9A943] focus:outline-none'
    : 'mt-1.5 w-full border border-[#101412]/20 bg-[#FFFFFF] px-4 py-3 text-sm text-[#101412] placeholder:text-[#829186] focus:border-[#101412] focus:outline-none';

  const labelClass = isDark
    ? 'block font-mono-tech text-xs text-[#F5F4EF]'
    : 'block font-mono-tech text-xs text-[#252A27]';

  if (result) {
    return (
      <div
        role="status"
        className={`border p-6 sm:p-8 ${
          isDark
            ? 'border-[#E9A943]/40 bg-[#141917] text-[#F5F4EF]'
            : 'border-[#101412]/15 bg-[#FFFFFF] text-[#101412]'
        }`}
      >
        <p className="font-mono-tech text-xs text-[#E9A943] uppercase">
          {result.status === 'delivered'
            ? 'Enquiry Delivered'
            : result.status === 'backend_not_configured'
              ? 'Enquiry Brief Prepared'
              : 'Delivery Attention Required'}{' '}
          · {result.referenceId}
        </p>
        <h3 className="font-display mt-2 text-2xl font-semibold">
          {result.status === 'delivered'
            ? 'Thank you — your assessment request is logged.'
            : 'Your assessment brief is ready to send.'}
        </h3>
        <p
          className={`mt-3 text-sm leading-relaxed ${
            isDark ? 'text-[#A6ACA7]' : 'text-[#252A27]/80'
          }`}
        >
          {result.message}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {result.mailtoHref && (
            <a
              href={result.mailtoHref}
              className="inline-flex min-h-[44px] items-center gap-2 bg-[#E9A943] px-5 py-2.5 text-xs font-semibold text-[#101412] transition-colors hover:bg-[#f0b95d]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Open in Email Client
            </a>
          )}
          <button
            type="button"
            onClick={handleCopyBrief}
            className={`inline-flex min-h-[44px] items-center gap-2 border px-4 py-2.5 text-xs font-medium ${
              isDark
                ? 'border-white/20 text-[#F5F4EF] hover:border-white/45'
                : 'border-[#101412]/20 text-[#101412] hover:border-[#101412]'
            }`}
          >
            {copied ? <Check className="h-4 w-4 text-[#E9A943]" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Brief Copied' : 'Copy Enquiry Brief'}
          </button>
          <button
            type="button"
            onClick={() => setResult(null)}
            className="min-h-[44px] px-3 text-xs underline opacity-75 hover:opacity-100"
          >
            Edit details
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formData.calculatorSummary && (
        <div
          className={`border p-4 text-xs leading-relaxed ${
            isDark
              ? 'border-[#E9A943]/35 bg-[#E9A943]/10 text-[#F5F4EF]'
              : 'border-[#101412]/15 bg-[#F5F4EF] text-[#252A27]'
          }`}
        >
          <span className="font-mono-tech block text-[11px] text-[#b47b1e] uppercase">
            Attached Calculator Estimate
          </span>
          <span className="mt-1 block">{formData.calculatorSummary}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="enquiry-full-name" className={labelClass}>
            Full name *
          </label>
          <input
            id="enquiry-full-name"
            type="text"
            required
            value={formData.fullName}
            onChange={(e) => setFormData((p) => ({ ...p, fullName: e.target.value }))}
            placeholder="Your full name"
            className={inputClass}
          />
          {errors.fullName && (
            <p className="mt-1.5 text-xs text-[#c2410c]" role="alert">
              {errors.fullName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="enquiry-phone" className={labelClass}>
            Phone number *
          </label>
          <input
            id="enquiry-phone"
            type="tel"
            required
            value={formData.phone}
            onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
            placeholder="+1 (555) 000-0000"
            className={inputClass}
          />
          {errors.phone && (
            <p className="mt-1.5 text-xs text-[#c2410c]" role="alert">
              {errors.phone}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="enquiry-email" className={labelClass}>
            Email address *
          </label>
          <input
            id="enquiry-email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
            placeholder="name@company.com"
            className={inputClass}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-[#c2410c]" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="enquiry-city" className={labelClass}>
            City or postal code *
          </label>
          <input
            id="enquiry-city"
            type="text"
            required
            value={formData.city}
            onChange={(e) => setFormData((p) => ({ ...p, city: e.target.value }))}
            placeholder="City or postal code"
            className={inputClass}
          />
          {errors.city && (
            <p className="mt-1.5 text-xs text-[#c2410c]" role="alert">
              {errors.city}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="enquiry-property-type" className={labelClass}>
            Property type
          </label>
          <select
            id="enquiry-property-type"
            value={formData.propertyType}
            onChange={(e) =>
              setFormData((p) => ({
                ...p,
                propertyType: e.target.value as PropertySector,
              }))
            }
            className={inputClass}
          >
            <option value="residential">Residential</option>
            <option value="commercial">Commercial</option>
            <option value="industrial">Industrial</option>
          </select>
        </div>

        <div>
          <label htmlFor="enquiry-service" className={labelClass}>
            Preferred service *
          </label>
          <select
            id="enquiry-service"
            value={formData.preferredService}
            onChange={(e) =>
              setFormData((p) => ({ ...p, preferredService: e.target.value }))
            }
            className={inputClass}
          >
            {SERVICE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.preferredService && (
            <p className="mt-1.5 text-xs text-[#c2410c]" role="alert">
              {errors.preferredService}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="enquiry-message" className={labelClass}>
          Project overview & roof details *
        </label>
        <textarea
          id="enquiry-message"
          rows={4}
          required
          value={formData.message}
          onChange={(e) => setFormData((p) => ({ ...p, message: e.target.value }))}
          placeholder="Tell us about your roof type, monthly electricity usage, or battery storage goals..."
          className={inputClass}
        />
        {errors.message && (
          <p className="mt-1.5 text-xs text-[#c2410c]" role="alert">
            {errors.message}
          </p>
        )}
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[48px] items-center gap-2.5 bg-[#E9A943] px-7 py-3 text-sm font-semibold text-[#101412] transition-colors hover:bg-[#f0b95d] disabled:opacity-50"
        >
          {submitting ? 'Preparing Request…' : 'Submit Assessment Enquiry'}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
