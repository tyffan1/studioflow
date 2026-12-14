import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
import { Appointment, Service, Specialist } from '../types';
import { formatLocalDateISO } from '../data/demoData';
import { STATUS_LABELS_RU } from '../utils/exportCsv';
import { formatDateRu, formatPriceRub } from '../utils/formatters';

interface AppointmentCalendarProps {
  appointments: Appointment[];
  services: Service[];
  specialists: Specialist[];
  onEditAppointment: (apt: Appointment) => void;
}

const MONTH_NAMES = [
  'Січень',
  'Лютий',
  'Березень',
  'Квітень',
  'Травень',
  'Червень',
  'Липень',
  'Серпень',
  'Вересень',
  'Жовтень',
  'Листопад',
  'Грудень',
];

const WEEK_HEADERS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

const STATUS_TEXT_CLASS: Record<Appointment['status'], string> = {
  New: 'text-blue-700',
  Confirmed: 'text-emerald-700',
  Completed: 'text-slate-600',
  Cancelled: 'text-red-700',
};

export const AppointmentCalendar: React.FC<AppointmentCalendarProps> = ({
  appointments,
  services,
  specialists,
  onEditAppointment,
}) => {
  const today = useMemo(() => new Date(), []);
  const todayISO = useMemo(() => formatLocalDateISO(today), [today]);

  const [viewMonth, setViewMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState<string>(todayISO);

  const serviceMap = useMemo(() => new Map(services.map((s) => [s.id, s])), [services]);
  const specialistMap = useMemo(
    () => new Map(specialists.map((sp) => [sp.id, sp])),
    [specialists],
  );

  const appointmentsByDate = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    for (const apt of appointments) {
      const list = map.get(apt.date) ?? [];
      list.push(apt);
      map.set(apt.date, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.time.localeCompare(b.time));
    }
    return map;
  }, [appointments]);

  const calendarCells = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7;

    const cells: ({ dateISO: string; day: number } | null)[] = [];
    for (let i = 0; i < startOffset; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateISO = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cells.push({ dateISO, day });
    }
    return cells;
  }, [viewMonth]);

  const dayAppointments = appointmentsByDate.get(selectedDate) ?? [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Calendar Grid */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-slate-900">
            {MONTH_NAMES[viewMonth.getMonth()]} {viewMonth.getFullYear()}
          </h3>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setViewMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
              }
              aria-label="Попередній місяць"
              className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMonth(new Date(today.getFullYear(), today.getMonth(), 1));
                setSelectedDate(todayISO);
              }}
              className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700 cursor-pointer"
            >
              Сьогодні
            </button>
            <button
              type="button"
              onClick={() =>
                setViewMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
              }
              aria-label="Наступний місяць"
              className="p-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-medium text-slate-500 mb-2">
          {WEEK_HEADERS.map((h) => (
            <div key={h} className="py-1">
              {h}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {calendarCells.map((cell, idx) => {
            if (!cell) {
              return <div key={`empty-${idx}`} className="h-14 sm:h-16" />;
            }
            const dayList = appointmentsByDate.get(cell.dateISO) ?? [];
            const activeCount = dayList.filter((a) => a.status !== 'Cancelled').length;
            const isSelected = cell.dateISO === selectedDate;
            const isToday = cell.dateISO === todayISO;

            return (
              <button
                key={cell.dateISO}
                type="button"
                onClick={() => setSelectedDate(cell.dateISO)}
                className={`h-14 sm:h-16 p-1.5 rounded-lg border text-left flex flex-col justify-between transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#1E3A8A] bg-blue-50/50'
                    : isToday
                      ? 'border-slate-400 bg-white'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <span
                  className={`text-xs font-mono tabular-nums ${
                    isSelected
                      ? 'font-bold text-[#1E3A8A]'
                      : isToday
                        ? 'font-bold text-slate-900'
                        : 'text-slate-700'
                  }`}
                >
                  {cell.day}
                </span>
                {activeCount > 0 && (
                  <span className="text-[11px] font-mono tabular-nums font-semibold text-slate-700">
                    {activeCount} зап.
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Schedule */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            Розклад: {formatDateRu(selectedDate)}
          </h3>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {dayAppointments.length} шт.
          </span>
        </div>

        {dayAppointments.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            На обрану дату записів немає.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 mt-1">
            {dayAppointments.map((apt) => {
              const service = serviceMap.get(apt.serviceId);
              const specialist = specialistMap.get(apt.specialistId);
              return (
                <div
                  key={apt.id}
                  className="py-3.5 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {apt.time}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className={`font-semibold ${STATUS_TEXT_CLASS[apt.status]}`}>
                        {STATUS_LABELS_RU[apt.status]}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {apt.bookingCode}
                      </span>
                    </div>
                    <div className="mt-1 font-medium text-sm text-slate-900 truncate">
                      {apt.clientName}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {service?.name ?? 'Послуга'} · {specialist?.name ?? 'Майстер'} ·{' '}
                      <span className="font-mono tabular-nums">
                        {formatPriceRub(apt.price)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onEditAppointment(apt)}
                    aria-label={`Редагувати запис ${apt.bookingCode}`}
                    className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors shrink-0 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
