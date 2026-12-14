import type { PropertySector } from '../config/calculatorConfig';

export interface EnquiryFormData {
  fullName: string;
  phone: string;
  email: string;
  propertyType: PropertySector;
  city: string;
  preferredService: string;
  message: string;
  calculatorSummary?: string;
}

export type EnquiryValidationErrors = Partial<Record<keyof EnquiryFormData, string>>;

export function validateEnquiryForm(data: EnquiryFormData): {
  isValid: boolean;
  errors: EnquiryValidationErrors;
} {
  const errors: EnquiryValidationErrors = {};

  if (!data.fullName.trim() || data.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(data.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  const digitsOnly = data.phone.replace(/[^\d]/g, '');
  if (digitsOnly.length < 7) {
    errors.phone = 'Please enter a valid contact phone number (at least 7 digits).';
  }

  if (!data.city.trim()) {
    errors.city = 'Please enter your city or postal code.';
  }

  if (!data.preferredService.trim()) {
    errors.preferredService = 'Please select a preferred service.';
  }

  if (!data.message.trim() || data.message.trim().length < 10) {
    errors.message = 'Please share a brief note on your property or energy goals (10+ characters).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
