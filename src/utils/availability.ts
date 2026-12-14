import { Appointment, Service, Specialist, TimeSlot } from '../types';
import { formatLocalDateISO } from '../data/demoData';

const BLOCKING_STATUSES = new Set(['New', 'Confirmed']);

export function timeToMinutes(time: string): number {
  const [hoursStr, minutesStr] = time.split(':');
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return NaN;
  }
  return hours * 60 + minutes;
}

export function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function intervalsOverlap(
  startA: number,
  endA: number,
  startB: number,
  endB: number,
): boolean {
  return startA < endB && startB < endA;
}

export interface ConflictCheckParams {
  specialistId: string;
  date: string;
  time: string;
  durationMinutes: number;
  appointments: Appointment[];
  excludeAppointmentId?: string;
}

export function hasAppointmentConflict({
  specialistId,
  date,
  time,
  durationMinutes,
  appointments,
  excludeAppointmentId,
}: ConflictCheckParams): boolean {
  const candidateStart = timeToMinutes(time);
  if (Number.isNaN(candidateStart) || durationMinutes <= 0) {
    return true;
  }
  const candidateEnd = candidateStart + durationMinutes;

  return appointments.some((apt) => {
    if (excludeAppointmentId && apt.id === excludeAppointmentId) {
      return false;
    }
    if (!BLOCKING_STATUSES.has(apt.status)) {
      return false;
    }
    if (apt.specialistId !== specialistId || apt.date !== date) {
      return false;
    }
    const existingStart = timeToMinutes(apt.time);
    const existingEnd = existingStart + apt.durationMinutes;
    return intervalsOverlap(candidateStart, candidateEnd, existingStart, existingEnd);
  });
}

export interface AvailabilityParams {
  date: string;
  service: Service;
  specialist: Specialist;
  appointments: Appointment[];
  stepMinutes?: number;
  referenceNow?: Date;
  excludeAppointmentId?: string;
  ignoreSpecialistAvailabilityFlag?: boolean;
}

export function getAvailableTimeSlots({
  date,
  service,
  specialist,
  appointments,
  stepMinutes = 30,
  referenceNow = new Date(),
  excludeAppointmentId,
  ignoreSpecialistAvailabilityFlag = false,
}: AvailabilityParams): TimeSlot[] {
  if (!ignoreSpecialistAvailabilityFlag && !specialist.available) {
    return [];
  }
  if (!specialist.serviceIds.includes(service.id)) {
    return [];
  }

  const workStartMin = timeToMinutes(specialist.workStart);
  const workEndMin = timeToMinutes(specialist.workEnd);
  if (Number.isNaN(workStartMin) || Number.isNaN(workEndMin) || workEndMin <= workStartMin) {
    return [];
  }

  const todayISO = formatLocalDateISO(referenceNow);
  if (date < todayISO) {
    return [];
  }

  const nowMinutes =
    date === todayISO ? referenceNow.getHours() * 60 + referenceNow.getMinutes() : -1;

  const slots: TimeSlot[] = [];
  for (let start = workStartMin; start + service.durationMinutes <= workEndMin; start += stepMinutes) {
    const time = minutesToTime(start);

    if (date === todayISO && start <= nowMinutes) {
      slots.push({
        time,
        available: false,
        reason: 'Час минув',
      });
      continue;
    }

    const conflict = hasAppointmentConflict({
      specialistId: specialist.id,
      date,
      time,
      durationMinutes: service.durationMinutes,
      appointments,
      excludeAppointmentId,
    });

    slots.push({
      time,
      available: !conflict,
      reason: conflict ? 'Зайнято' : undefined,
    });
  }

  return slots;
}

export function getEligibleSpecialists(
  specialists: Specialist[],
  serviceId: string | null,
  onlyAvailable = true,
): Specialist[] {
  return specialists.filter((sp) => {
    if (onlyAvailable && !sp.available) return false;
    if (serviceId && !sp.serviceIds.includes(serviceId)) return false;
    return true;
  });
}

export function getUpcomingDates(daysCount = 14, baseDate: Date = new Date()): string[] {
  const result: string[] = [];
  for (let i = 0; i < daysCount; i += 1) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + i);
    result.push(formatLocalDateISO(d));
  }
  return result;
}
