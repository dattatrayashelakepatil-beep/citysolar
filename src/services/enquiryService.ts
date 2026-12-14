import { COMPANY_CONFIG } from '../config/company';
import type { EnquiryFormData } from '../utils/enquiryValidation';

export interface EnquirySubmissionResult {
  status: 'delivered' | 'backend_not_configured' | 'error';
  referenceId: string;
  message: string;
  mailtoHref?: string;
  payloadPreview: EnquiryFormData;
}

/**
 * Clean backend integration point for CITY SOLAR enquiries.
 * Set VITE_ENQUIRY_ENDPOINT in your deployment environment to connect
 * directly to your CRM, webhook, or backend API route.
 *
 * When no backend endpoint is configured, this service transparently informs
 * the visitor rather than pretending an enquiry was transmitted.
 */
export async function submitEnquiry(
  data: EnquiryFormData,
): Promise<EnquirySubmissionResult> {
  const endpoint = import.meta.env.VITE_ENQUIRY_ENDPOINT as string | undefined;
  const referenceId = `CS-${Date.now().toString(36).toUpperCase().slice(-6)}`;

  const subject = encodeURIComponent(
    `CITY SOLAR Assessment Request — ${data.preferredService} (${data.city})`,
  );
  const bodyLines = [
    `Reference: ${referenceId}`,
    `Name: ${data.fullName}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone}`,
    `Property Type: ${data.propertyType}`,
    `City / Postal: ${data.city}`,
    `Preferred Service: ${data.preferredService}`,
    data.calculatorSummary ? `\nIndicative Calculator Summary:\n${data.calculatorSummary}` : '',
    `\nProject Notes:\n${data.message}`,
  ].filter(Boolean);
  const mailtoHref = `mailto:${COMPANY_CONFIG.contact.email}?subject=${subject}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

  if (!endpoint) {
    return {
      status: 'backend_not_configured',
      referenceId,
      message:
        'Your enquiry brief has been validated and prepared locally. Online form delivery is ready to connect to a live backend endpoint — you can send this brief directly via email or copy it below.',
      mailtoHref,
      payloadPreview: data,
    };
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        referenceId,
        submittedAt: new Date().toISOString(),
        ...data,
      }),
    });

    if (!response.ok) {
      return {
        status: 'error',
        referenceId,
        message:
          'We could not reach the enquiry server at this moment. Please try again or email our engineering desk directly.',
        mailtoHref,
        payloadPreview: data,
      };
    }

    return {
      status: 'delivered',
      referenceId,
      message:
        'Your solar assessment enquiry has been received by the CITY SOLAR engineering team. We will respond within one business day.',
      mailtoHref,
      payloadPreview: data,
    };
  } catch {
    return {
      status: 'error',
      referenceId,
      message:
        'Network interruption prevented delivery. You can retry or send the prepared brief directly via email.',
      mailtoHref,
      payloadPreview: data,
    };
  }
}
