import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAvailableTimeSlots,
  getEligibleSpecialists,
  hasAppointmentConflict,
  intervalsOverlap,
} from './availability';
import { createDemoState, formatLocalDateISO } from '../data/demoData';

test('intervalsOverlap detects overlapping intervals accurately', () => {
  // 10:00-11:00 and 10:30-11:30 overlap
  assert.equal(intervalsOverlap(600, 660, 630, 690), true);
  // Adjacent intervals 10:00-11:00 and 11:00-12:00 do NOT overlap
  assert.equal(intervalsOverlap(600, 660, 660, 720), false);
  // Completely separate
  assert.equal(intervalsOverlap(600, 660, 720, 780), false);
});

test('hasAppointmentConflict blocks New and Confirmed but ignores Cancelled', () => {
  const baseDate = new Date('2026-12-14T08:00:00');
  const state = createDemoState(baseDate);
  const today = formatLocalDateISO(baseDate);

  // Anna has Confirmed appointment today at 11:00 for 60 min (11:00-12:00)
  assert.equal(
    hasAppointmentConflict({
      specialistId: 'spec-anna',
      date: today,
      time: '11:00',
      durationMinutes: 60,
      appointments: state.appointments,
    }),
    true,
  );

  // 10:30 for 60 min (10:30-11:30) also overlaps 11:00-12:00
  assert.equal(
    hasAppointmentConflict({
      specialistId: 'spec-anna',
      date: today,
      time: '10:30',
      durationMinutes: 60,
      appointments: state.appointments,
    }),
    true,
  );

  // 12:00 for 60 min is free
  assert.equal(
    hasAppointmentConflict({
      specialistId: 'spec-anna',
      date: today,
      time: '12:00',
      durationMinutes: 60,
      appointments: state.appointments,
    }),
    false,
  );

  // Rescheduling the same appointment onto its own slot should exclude itself
  assert.equal(
    hasAppointmentConflict({
      specialistId: 'spec-anna',
      date: today,
      time: '11:00',
      durationMinutes: 60,
      appointments: state.appointments,
      excludeAppointmentId: 'apt-101',
    }),
    false,
  );

  // Elena had a Cancelled appointment yesterday at 18:00 — cancelled must NOT block
  const yesterday = formatLocalDateISO(new Date('2026-12-13T08:00:00'));
  assert.equal(
    hasAppointmentConflict({
      specialistId: 'spec-elena',
      date: yesterday,
      time: '18:00',
      durationMinutes: 90,
      appointments: state.appointments,
    }),
    false,
  );
});

test('getAvailableTimeSlots excludes occupied slots and past times for today', () => {
  const refNow = new Date('2026-12-14T10:15:00');
  const state = createDemoState(refNow);
  const today = formatLocalDateISO(refNow);
  const haircut = state.services.find((s) => s.id === 'srv-haircut')!;
  const anna = state.specialists.find((sp) => sp.id === 'spec-anna')!;

  const slots = getAvailableTimeSlots({
    date: today,
    service: haircut,
    specialist: anna,
    appointments: state.appointments,
    referenceNow: refNow,
  });

  const slot1000 = slots.find((s) => s.time === '10:00');
  const slot1030 = slots.find((s) => s.time === '10:30');
  const slot1100 = slots.find((s) => s.time === '11:00');
  const slot1200 = slots.find((s) => s.time === '12:00');

  assert.equal(slot1000?.available, false);
  assert.equal(slot1000?.reason, 'Час минув');

  // 10:30 overlaps 11:00-12:00 for a 60m service
  assert.equal(slot1030?.available, false);
  assert.equal(slot1030?.reason, 'Зайнято');

  assert.equal(slot1100?.available, false);
  assert.equal(slot1100?.reason, 'Зайнято');

  assert.equal(slot1200?.available, true);
});

test('getAvailableTimeSlots returns empty when specialist is unavailable or lacks service', () => {
  const refNow = new Date('2026-12-14T08:00:00');
  const state = createDemoState(refNow);
  const tomorrow = formatLocalDateISO(new Date('2026-12-15T08:00:00'));
  const beard = state.services.find((s) => s.id === 'srv-beard')!;
  const anna = state.specialists.find((sp) => sp.id === 'spec-anna')!;

  // Anna does not perform beard modeling
  assert.deepEqual(
    getAvailableTimeSlots({
      date: tomorrow,
      service: beard,
      specialist: anna,
      appointments: state.appointments,
      referenceNow: refNow,
    }),
    [],
  );

  // Unavailable specialist returns empty unless ignored
  const dmitryUnavailable = { ...state.specialists.find((sp) => sp.id === 'spec-dmitry')!, available: false };
  assert.deepEqual(
    getAvailableTimeSlots({
      date: tomorrow,
      service: beard,
      specialist: dmitryUnavailable,
      appointments: state.appointments,
      referenceNow: refNow,
    }),
    [],
  );
});

test('getEligibleSpecialists filters by availability and serviceId', () => {
  const state = createDemoState(new Date('2026-12-14T08:00:00'));
  const beardSpecialists = getEligibleSpecialists(state.specialists, 'srv-beard');
  assert.equal(beardSpecialists.length, 1);
  assert.equal(beardSpecialists[0].id, 'spec-dmitry');
});
