import React, { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { Appointment, AppointmentStatus, Service, Specialist, StudioState } from '../types';
import { computeDashboardStats } from '../services/appointmentService';
import { formatDateRu, formatPriceRub } from '../utils/formatters';
import { STATUS_LABELS_RU } from '../utils/exportCsv';

interface DashboardPageProps {
  state: StudioState;
  onUpdateStatus: (appointmentId: string, status: AppointmentStatus) => void;
  onOpenAppointments: () => void;
}

const STATUS_TEXT_CLASS: Record<AppointmentStatus, string> = {
  New: 'text-blue-700',
  Confirmed: 'text-emerald-700',
  Completed: 'text-slate-600',
  Cancelled: 'text-red-700',
};

export const DashboardPage: React.FC<DashboardPageProps> = ({
  state,
  onUpdateStatus,
  onOpenAppointments,
}) => {
  const stats = useMemo(() => computeDashboardStats(state), [state]);

  const serviceMap = useMemo(
    () => new Map<string, Service>(state.services.map((s) => [s.id, s])),
    [state.services],
  );
  const specialistMap = useMemo(
    () => new Map<string, Specialist>(state.specialists.map((sp) => [sp.id, sp])),
    [state.specialists],
  );

  const recentAppointments = useMemo(() => {
    return [...state.appointments]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 6);
  }, [state.appointments]);

  return (
    <div className="space-y-8">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Записів на сьогодні</div>
          <div
            data-testid="kpi-today-count"
            className="mt-2 text-3xl font-bold text-slate-900 font-mono tabular-nums"
          >
            {stats.todayCount}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Активних візитів без урахування скасувань
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Нових заявок (клієнти)</div>
          <div
            data-testid="kpi-new-clients"
            className="mt-2 text-3xl font-bold text-slate-900 font-mono tabular-nums"
          >
            {stats.newClientsCount}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Очікують підтвердження адміністратора
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Завершених записів</div>
          <div
            data-testid="kpi-completed-count"
            className="mt-2 text-3xl font-bold text-slate-900 font-mono tabular-nums"
          >
            {stats.completedCount}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">Успішно проведені візити</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Орієнтовна виручка</div>
          <div
            data-testid="kpi-estimated-revenue"
            className="mt-2 text-3xl font-bold text-slate-900 font-mono tabular-nums"
          >
            {formatPriceRub(stats.estimatedRevenue)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Завершені + підтверджені записи
          </div>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Останні бронювання</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Швидка зміна статусу за новими й поточними заявками
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAppointments}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A8A] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Усі записи</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {recentAppointments.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Бронювань поки що немає.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4 font-medium">Код</th>
                  <th className="py-3 px-4 font-medium">Клієнт</th>
                  <th className="py-3 px-4 font-medium">Послуга та майстер</th>
                  <th className="py-3 px-4 font-medium">Дата та час</th>
                  <th className="py-3 px-4 font-medium text-right">Сума</th>
                  <th className="py-3 px-4 font-medium">Статус</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentAppointments.map((apt: Appointment) => {
                  const service = serviceMap.get(apt.serviceId);
                  const specialist = specialistMap.get(apt.specialistId);
                  return (
                    <tr key={apt.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {apt.bookingCode}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{apt.clientName}</div>
                        <div className="text-xs font-mono text-slate-500 tabular-nums">
                          {apt.clientPhone}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="text-slate-900">{service?.name ?? 'Послуга'}</div>
                        <div className="text-xs text-slate-500">
                          {specialist?.name ?? 'Спеціаліст'}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        {formatDateRu(apt.date)} · {apt.time}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatPriceRub(apt.price)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <select
                          aria-label={`Статус запису ${apt.bookingCode}`}
                          value={apt.status}
                          onChange={(e) =>
                            onUpdateStatus(apt.id, e.target.value as AppointmentStatus)
                          }
                          className={`text-xs font-semibold bg-white border border-slate-200 rounded-md px-2.5 py-1.5 focus:outline-2 focus:outline-[#1E3A8A] cursor-pointer ${STATUS_TEXT_CLASS[apt.status]}`}
                        >
                          {(['New', 'Confirmed', 'Completed', 'Cancelled'] as AppointmentStatus[]).map(
                            (st) => (
                              <option key={st} value={st} className="text-slate-900">
                                {STATUS_LABELS_RU[st]}
                              </option>
                            ),
                          )}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
