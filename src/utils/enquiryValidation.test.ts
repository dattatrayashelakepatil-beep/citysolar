import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEnquiryForm, type EnquiryFormData } from './enquiryValidation';

const validPayload: EnquiryFormData = {
  fullName: 'Elena Lindqvist',
  phone: '+1 415 555 0194',
  email: 'elena@nordic-atelier.example',
  propertyType: 'residential',
  city: 'San Francisco',
  preferredService: 'Residential Solar & Storage Assessment',
  message: 'Looking to evaluate a flush-mounted rooftop solar array and battery backup for our residence.',
};

test('accepts complete valid enquiry payload', () => {
  const result = validateEnquiryForm(validPayload);
  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, {});
});

test('flags missing required fields and malformed email/phone', () => {
  const result = validateEnquiryForm({
    fullName: '',
    phone: '123',
    email: 'invalid-email',
    propertyType: 'commercial',
    city: '',
    preferredService: '',
    message: 'Short',
  });
  assert.equal(result.isValid, false);
  assert.ok(result.errors.fullName);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.email);
  assert.ok(result.errors.city);
  assert.ok(result.errors.preferredService);
  assert.ok(result.errors.message);
});
