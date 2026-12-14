import { Appointment, AppointmentStatus, Service, Specialist } from '../types';

export const STATUS_LABELS_RU: Record<AppointmentStatus, string> = {
  New: 'Нова',
  Confirmed: 'Підтверджена',
  Completed: 'Завершена',
  Cancelled: 'Скасована',
};

function escapeCsvCell(value: string | number | undefined): string {
  const str = value === undefined ? '' : String(value);
  if (/[",;\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildAppointmentsCsv(
  appointments: Appointment[],
  services: Service[],
  specialists: Specialist[],
): string {
  const serviceMap = new Map(services.map((s) => [s.id, s]));
  const specialistMap = new Map(specialists.map((sp) => [sp.id, sp]));

  const headers = [
    'Код броні',
    'Дата',
    'Час',
    'Клієнт',
    'Телефон',
    'Послуга',
    'Майстер',
    'Тривалість (хв)',
    'Вартість (₴)',
    'Статус',
    'Коментар',
  ];

  const rows = appointments.map((apt) => {
    const serviceName = serviceMap.get(apt.serviceId)?.name ?? 'Видалена послуга';
    const specialistName = specialistMap.get(apt.specialistId)?.name ?? 'Спеціаліст';
    return [
      apt.bookingCode,
      apt.date,
      apt.time,
      apt.clientName,
      apt.clientPhone,
      serviceName,
      specialistName,
      apt.durationMinutes,
      apt.price,
      STATUS_LABELS_RU[apt.status],
      apt.notes ?? '',
    ]
      .map(escapeCsvCell)
      .join(';');
  });

  return '\uFEFF' + [headers.map(escapeCsvCell).join(';'), ...rows].join('\r\n');
}

export function downloadAppointmentsCsv(
  appointments: Appointment[],
  services: Service[],
  specialists: Specialist[],
  filename = 'studioflow-appointments.csv',
): void {
  const csvContent = buildAppointmentsCsv(appointments, services, specialists);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
