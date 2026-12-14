import { formatLocalDateISO } from '../data/demoData';
import {
  Appointment,
  AppointmentStatus,
  DashboardStats,
  Service,
  Specialist,
  StudioState,
} from '../types';
import { hasAppointmentConflict } from '../utils/availability';
import { normalizePhoneDigits } from '../utils/validation';

export interface AppointmentFilter {
  search?: string;
  status?: AppointmentStatus | 'All';
  date?: string;
  specialistId?: string;
}

export function computeDashboardStats(
  state: StudioState,
  referenceDate: Date = new Date(),
): DashboardStats {
  const todayISO = formatLocalDateISO(referenceDate);

  let todayCount = 0;
  let completedCount = 0;
  let estimatedRevenue = 0;
  let confirmedUpcomingRevenue = 0;
  let activeTotalCount = 0;
  const newClientPhones = new Set<string>();

  for (const apt of state.appointments) {
    if (apt.date === todayISO && apt.status !== 'Cancelled') {
      todayCount += 1;
    }
    if (apt.status === 'Completed') {
      completedCount += 1;
      estimatedRevenue += apt.price;
    } else if (apt.status === 'Confirmed') {
      confirmedUpcomingRevenue += apt.price;
      estimatedRevenue += apt.price;
      activeTotalCount += 1;
    } else if (apt.status === 'New') {
      activeTotalCount += 1;
      const phoneKey = normalizePhoneDigits(apt.clientPhone) || apt.clientName.toLowerCase();
      newClientPhones.add(phoneKey);
    }
  }

  return {
    todayCount,
    newClientsCount: newClientPhones.size,
    completedCount,
    estimatedRevenue,
    confirmedUpcomingRevenue,
    activeTotalCount,
  };
}

export function filterAppointments(
  appointments: Appointment[],
  services: Service[],
  specialists: Specialist[],
  filter: AppointmentFilter,
): Appointment[] {
  const serviceMap = new Map(services.map((s) => [s.id, s.name.toLowerCase()]));
  const specialistMap = new Map(specialists.map((sp) => [sp.id, sp.name.toLowerCase()]));
  const query = (filter.search ?? '').trim().toLowerCase();

  return appointments
    .filter((apt) => {
      if (filter.status && filter.status !== 'All' && apt.status !== filter.status) {
        return false;
      }
      if (filter.date && apt.date !== filter.date) {
        return false;
      }
      if (filter.specialistId && filter.specialistId !== 'All' && apt.specialistId !== filter.specialistId) {
        return false;
      }
      if (query) {
        const serviceName = serviceMap.get(apt.serviceId) ?? '';
        const specialistName = specialistMap.get(apt.specialistId) ?? '';
        const haystack = [
          apt.clientName.toLowerCase(),
          apt.clientPhone.toLowerCase(),
          normalizePhoneDigits(apt.clientPhone),
          apt.bookingCode.toLowerCase(),
          serviceName,
          specialistName,
        ].join(' ');
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    })
    .sort((a, b) => {
      const dateCmp = b.date.localeCompare(a.date);
      if (dateCmp !== 0) return dateCmp;
      return b.time.localeCompare(a.time);
    });
}

export function updateAppointmentStatusInState(
  state: StudioState,
  appointmentId: string,
  status: AppointmentStatus,
): StudioState {
  return {
    ...state,
    appointments: state.appointments.map((apt) =>
      apt.id === appointmentId ? { ...apt, status } : apt,
    ),
  };
}

export interface UpdateAppointmentPayload {
  id: string;
  serviceId: string;
  specialistId: string;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  notes?: string;
  status: AppointmentStatus;
}

export function updateAppointmentInState(
  state: StudioState,
  payload: UpdateAppointmentPayload,
): { ok: true; state: StudioState } | { ok: false; error: string } {
  const service = state.services.find((s) => s.id === payload.serviceId);
  if (!service) {
    return { ok: false, error: 'Обрану послугу не знайдено.' };
  }

  const specialist = state.specialists.find((sp) => sp.id === payload.specialistId);
  if (!specialist) {
    return { ok: false, error: 'Обраного спеціаліста не знайдено.' };
  }

  if (payload.status === 'New' || payload.status === 'Confirmed') {
    const conflict = hasAppointmentConflict({
      specialistId: payload.specialistId,
      date: payload.date,
      time: payload.time,
      durationMinutes: service.durationMinutes,
      appointments: state.appointments,
      excludeAppointmentId: payload.id,
    });
    if (conflict) {
      return {
        ok: false,
        error: 'Обраний інтервал перетинається з іншим активним записом цього майстра.',
      };
    }
  }

  const nextAppointments = state.appointments.map((apt) =>
    apt.id === payload.id
      ? {
          ...apt,
          serviceId: payload.serviceId,
          specialistId: payload.specialistId,
          date: payload.date,
          time: payload.time,
          durationMinutes: service.durationMinutes,
          price: service.price,
          clientName: payload.clientName.trim(),
          clientPhone: payload.clientPhone.trim(),
          notes: payload.notes?.trim() || undefined,
          status: payload.status,
        }
      : apt,
  );

  return {
    ok: true,
    state: {
      ...state,
      appointments: nextAppointments,
    },
  };
}

export function upsertServiceInState(
  state: StudioState,
  serviceInput: Omit<Service, 'id'> & { id?: string },
): StudioState {
  if (serviceInput.id) {
    return {
      ...state,
      services: state.services.map((s) =>
        s.id === serviceInput.id ? { ...s, ...serviceInput, id: s.id } : s,
      ),
    };
  }
  const newService: Service = {
    ...serviceInput,
    id: `srv-${Date.now().toString(36)}`,
  };
  return {
    ...state,
    services: [...state.services, newService],
  };
}

export function deleteServiceInState(state: StudioState, serviceId: string): StudioState {
  return {
    ...state,
    services: state.services.filter((s) => s.id !== serviceId),
    specialists: state.specialists.map((sp) => ({
      ...sp,
      serviceIds: sp.serviceIds.filter((id) => id !== serviceId),
    })),
  };
}

export function upsertSpecialistInState(
  state: StudioState,
  specialistInput: Omit<Specialist, 'id'> & { id?: string },
): StudioState {
  if (specialistInput.id) {
    return {
      ...state,
      specialists: state.specialists.map((sp) =>
        sp.id === specialistInput.id ? { ...sp, ...specialistInput, id: sp.id } : sp,
      ),
    };
  }
  const newSpecialist: Specialist = {
    ...specialistInput,
    id: `spec-${Date.now().toString(36)}`,
  };
  return {
    ...state,
    specialists: [...state.specialists, newSpecialist],
  };
}

export function toggleSpecialistAvailabilityInState(
  state: StudioState,
  specialistId: string,
): StudioState {
  return {
    ...state,
    specialists: state.specialists.map((sp) =>
      sp.id === specialistId ? { ...sp, available: !sp.available } : sp,
    ),
  };
}
