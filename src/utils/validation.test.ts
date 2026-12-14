import test from 'node:test';
import assert from 'node:assert/strict';
import { formatPhoneInput, isValidPhone, validateBookingForm, validateServiceForm } from './validation';

test('phone validation and formatting handles Ukrainian phone numbers', () => {
  assert.equal(isValidPhone('+380 (67) 442-18-90'), true);
  assert.equal(isValidPhone('0674421890'), true);
  assert.equal(isValidPhone('380501234567'), true);
  assert.equal(isValidPhone('12345'), false);
  assert.equal(formatPhoneInput('0674421890'), '+380 (67) 442-18-90');
  assert.equal(formatPhoneInput('671234567'), '+380 (67) 123-45-67');
  assert.equal(formatPhoneInput('380501234567'), '+380 (50) 123-45-67');
});

test('validateBookingForm rejects empty fields and accepts valid data', () => {
  const invalid = validateBookingForm({
    serviceId: '',
    specialistId: '',
    date: '',
    time: '',
    clientName: 'А',
    clientPhone: '123',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.serviceId);
  assert.ok(invalid.errors.clientName);
  assert.ok(invalid.errors.clientPhone);

  const valid = validateBookingForm({
    serviceId: 'srv-haircut',
    specialistId: 'spec-anna',
    date: '2026-12-15',
    time: '12:00',
    clientName: 'Іван Петренко',
    clientPhone: '+380 (67) 111-22-33',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('validateServiceForm validates price and duration bounds', () => {
  const bad = validateServiceForm({
    name: 'А',
    category: '',
    description: '',
    price: 0,
    durationMinutes: 5,
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.price);
  assert.ok(bad.errors.durationMinutes);
});
