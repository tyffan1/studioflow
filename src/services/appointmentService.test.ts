import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoState, formatLocalDateISO } from '../data/demoData';
import { createBookingInState } from './bookingService';
import {
  computeDashboardStats,
  deleteServiceInState,
  filterAppointments,
  updateAppointmentInState,
  updateAppointmentStatusInState,
} from './appointmentService';
import { buildAppointmentsCsv } from '../utils/exportCsv';

test('createBookingInState creates booking and prevents double-booking on same slot', () => {
  const baseDate = new Date('2026-12-14T08:00:00');
  const state = createDemoState(baseDate);
  const tomorrow = formatLocalDateISO(new Date('2026-12-15T08:00:00'));

  const first = createBookingInState(state, {
    serviceId: 'srv-haircut',
    specialistId: 'spec-anna',
    date: tomorrow,
    time: '14:00',
    clientName: 'Катерина Смирнова',
    clientPhone: '+380 (67) 555-44-33',
  });

  assert.equal(first.ok, true);
  if (!first.ok) return;
  assert.equal(first.appointment.status, 'New');
  assert.equal(first.state.appointments.length, state.appointments.length + 1);

  const second = createBookingInState(first.state, {
    serviceId: 'srv-haircut',
    specialistId: 'spec-anna',
    date: tomorrow,
    time: '14:30',
    clientName: 'Олег Коваленко',
    clientPhone: '+380 (50) 999-88-77',
  });
  assert.equal(second.ok, false);
});

test('computeDashboardStats counts today, new clients, completed, and revenue', () => {
  const baseDate = new Date('2026-12-14T08:00:00');
  const state = createDemoState(baseDate);
  const stats = computeDashboardStats(state, baseDate);

  assert.equal(stats.todayCount, 4);
  // 3 Completed appointments in demo data: 1500 + 1850 + 2200 = 5550
  assert.equal(stats.completedCount, 3);
  // Estimated revenue = Completed (5550) + Confirmed (1500 + 1850 + 950 = 4300) = 9850
  assert.equal(stats.estimatedRevenue, 9850);
  assert.equal(stats.newClientsCount, 3);
});

test('filterAppointments searches by name/phone/code and filters by status', () => {
  const state = createDemoState(new Date('2026-12-14T08:00:00'));
  const cancelled = filterAppointments(state.appointments, state.services, state.specialists, {
    status: 'Cancelled',
  });
  assert.equal(cancelled.length, 1);
  assert.equal(cancelled[0].bookingCode, 'SF-1040');

  const searchRes = filterAppointments(state.appointments, state.services, state.specialists, {
    search: 'Кравцова',
  });
  assert.equal(searchRes.length, 1);
  assert.equal(searchRes[0].id, 'apt-101');
});

test('updateAppointmentInState prevents conflicting reschedule and updates valid reschedule', () => {
  const baseDate = new Date('2026-12-14T08:00:00');
  const state = createDemoState(baseDate);
  const today = formatLocalDateISO(baseDate);

  const booked = createBookingInState(state, {
    serviceId: 'srv-haircut',
    specialistId: 'spec-anna',
    date: today,
    time: '15:00',
    clientName: 'Тест Клієнт',
    clientPhone: '+380 (67) 111-22-33',
  });
  assert.equal(booked.ok, true);
  if (!booked.ok) return;

  const conflictMove = updateAppointmentInState(booked.state, {
    id: 'apt-101',
    serviceId: 'srv-haircut',
    specialistId: 'spec-anna',
    date: today,
    time: '15:00',
    clientName: 'Марія Кравцова',
    clientPhone: '+380 (67) 442-18-90',
    status: 'Confirmed',
  });
  assert.equal(conflictMove.ok, false);

  const validMove = updateAppointmentInState(booked.state, {
    id: 'apt-101',
    serviceId: 'srv-haircut',
    specialistId: 'spec-anna',
    date: today,
    time: '16:30',
    clientName: 'Марія Кравцова',
    clientPhone: '+380 (67) 442-18-90',
    status: 'Confirmed',
  });
  assert.equal(validMove.ok, true);

  const afterStatus = updateAppointmentStatusInState(state, 'apt-102', 'Completed');
  assert.equal(afterStatus.appointments.find((a) => a.id === 'apt-102')?.status, 'Completed');
});

test('deleteServiceInState removes service and detaches it from specialists', () => {
  const state = createDemoState(new Date('2026-12-14T08:00:00'));
  const next = deleteServiceInState(state, 'srv-beard');
  assert.equal(next.services.some((s) => s.id === 'srv-beard'), false);
  assert.equal(
    next.specialists.every((sp) => !sp.serviceIds.includes('srv-beard')),
    true,
  );
});

test('buildAppointmentsCsv generates UTF-8 BOM CSV with Ukrainian headers and rows', () => {
  const state = createDemoState(new Date('2026-12-14T08:00:00'));
  const csv = buildAppointmentsCsv(state.appointments.slice(0, 2), state.services, state.specialists);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('Код броні;Дата;Час;Клієнт'));
  assert.ok(csv.includes('SF-1041'));
  assert.ok(csv.includes('Марія Кравцова'));
});
