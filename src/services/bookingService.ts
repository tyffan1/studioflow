import { Appointment, BookingInput, StudioState } from '../types';
import { hasAppointmentConflict } from '../utils/availability';
import { validateBookingForm } from '../utils/validation';

export type BookingResult =
  | { ok: true; appointment: Appointment; state: StudioState }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export function generateBookingCode(existingCount: number): string {
  const num = 1050 + existingCount + Math.floor(Math.random() * 90);
  return `SF-${num}`;
}

export function createBookingInState(
  state: StudioState,
  input: BookingInput,
  options?: { allowUnavailableSpecialist?: boolean; createdAt?: string; status?: 'New' | 'Confirmed' },
): BookingResult {
  const validation = validateBookingForm({
    serviceId: input.serviceId,
    specialistId: input.specialistId,
    date: input.date,
    time: input.time,
    clientName: input.clientName,
    clientPhone: input.clientPhone,
  });

  if (!validation.valid) {
    return {
      ok: false,
      error: 'Перевірте заповнення обовʼязкових полів форми.',
      fieldErrors: validation.errors,
    };
  }

  const service = state.services.find((s) => s.id === input.serviceId);
  if (!service) {
    return { ok: false, error: 'Обрана послуга більше недоступна.' };
  }

  const specialist = state.specialists.find((sp) => sp.id === input.specialistId);
  if (!specialist) {
    return { ok: false, error: 'Обраного спеціаліста не знайдено.' };
  }

  if (!options?.allowUnavailableSpecialist && !specialist.available) {
    return { ok: false, error: 'Цей спеціаліст наразі тимчасово недоступний для запису.' };
  }

  if (!specialist.serviceIds.includes(service.id)) {
    return { ok: false, error: 'Обраний спеціаліст не надає вказану послугу.' };
  }

  const conflict = hasAppointmentConflict({
    specialistId: specialist.id,
    date: input.date,
    time: input.time,
    durationMinutes: service.durationMinutes,
    appointments: state.appointments,
  });

  if (conflict) {
    return {
      ok: false,
      error: 'На жаль, обраний часовий інтервал уже зайнятий. Оберіть інший час.',
    };
  }

  const appointment: Appointment = {
    id: `apt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    bookingCode: generateBookingCode(state.appointments.length),
    serviceId: service.id,
    specialistId: specialist.id,
    date: input.date,
    time: input.time,
    durationMinutes: service.durationMinutes,
    price: service.price,
    clientName: input.clientName.trim(),
    clientPhone: input.clientPhone.trim(),
    notes: input.notes?.trim() || undefined,
    status: options?.status ?? 'New',
    createdAt: options?.createdAt ?? new Date().toISOString(),
  };

  return {
    ok: true,
    appointment,
    state: {
      ...state,
      appointments: [appointment, ...state.appointments],
    },
  };
}
