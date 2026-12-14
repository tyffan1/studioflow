import React, { useMemo, useState } from 'react';
import { CalendarDays, Download, List, Pencil, Plus, Search, XCircle } from 'lucide-react';
import {
  Appointment,
  AppointmentStatus,
  BookingInput,
  Service,
  Specialist,
} from '../types';
import {
  filterAppointments,
  UpdateAppointmentPayload,
} from '../services/appointmentService';
import { BookingResult } from '../services/bookingService';
import { AppointmentCalendar } from '../components/AppointmentCalendar';
import { Modal } from '../components/Modal';
import { getAvailableTimeSlots } from '../utils/availability';
import { formatDateRu, formatDuration, formatPriceRub } from '../utils/formatters';
import { downloadAppointmentsCsv, STATUS_LABELS_RU } from '../utils/exportCsv';
import { formatPhoneInput, validateBookingForm } from '../utils/validation';
import { formatLocalDateISO } from '../data/demoData';

interface AppointmentsPageProps {
  appointments: Appointment[];
  services: Service[];
  specialists: Specialist[];
  onUpdateStatus: (appointmentId: string, status: AppointmentStatus) => void;
  onUpdateAppointment: (
    payload: UpdateAppointmentPayload,
  ) => { ok: true } | { ok: false; error: string };
  onCreateAppointment: (input: BookingInput) => BookingResult;
}

const STATUS_OPTIONS: (AppointmentStatus | 'All')[] = [
  'All',
  'New',
  'Confirmed',
  'Completed',
  'Cancelled',
];

const STATUS_TEXT_CLASS: Record<AppointmentStatus, string> = {
  New: 'text-blue-700',
  Confirmed: 'text-emerald-700',
  Completed: 'text-slate-600',
  Cancelled: 'text-red-700',
};

export const AppointmentsPage: React.FC<AppointmentsPageProps> = ({
  appointments,
  services,
  specialists,
  onUpdateStatus,
  onUpdateAppointment,
  onCreateAppointment,
}) => {
  const [viewMode, setViewMode] = useState<'table' | 'calendar'>('table');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'All'>('All');
  const [specialistFilter, setSpecialistFilter] = useState<string>('All');

  const [editingApt, setEditingApt] = useState<Appointment | null>(null);
  const [creatingOpen, setCreatingOpen] = useState(false);

  const [formServiceId, setFormServiceId] = useState('');
  const [formSpecialistId, setFormSpecialistId] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formTime, setFormTime] = useState('');
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formStatus, setFormStatus] = useState<AppointmentStatus>('New');
  const [formError, setFormError] = useState<string | null>(null);

  const serviceMap = useMemo(() => new Map(services.map((s) => [s.id, s])), [services]);
  const specialistMap = useMemo(
    () => new Map(specialists.map((sp) => [sp.id, sp])),
    [specialists],
  );

  const filteredAppointments = useMemo(
    () =>
      filterAppointments(appointments, services, specialists, {
        search,
        status: statusFilter,
        specialistId: specialistFilter,
      }),
    [appointments, services, specialists, search, statusFilter, specialistFilter],
  );

  const openEditModal = (apt: Appointment) => {
    setEditingApt(apt);
    setCreatingOpen(false);
    setFormServiceId(apt.serviceId);
    setFormSpecialistId(apt.specialistId);
    setFormDate(apt.date);
    setFormTime(apt.time);
    setFormName(apt.clientName);
    setFormPhone(apt.clientPhone);
    setFormNotes(apt.notes ?? '');
    setFormStatus(apt.status);
    setFormError(null);
  };

  const openCreateModal = () => {
    const defaultService = services[0]?.id ?? '';
    const defaultSpecialist =
      specialists.find((sp) => sp.serviceIds.includes(defaultService))?.id ??
      specialists[0]?.id ??
      '';
    setEditingApt(null);
    setCreatingOpen(true);
    setFormServiceId(defaultService);
    setFormSpecialistId(defaultSpecialist);
    setFormDate(formatLocalDateISO(new Date()));
    setFormTime('');
    setFormName('');
    setFormPhone('');
    setFormNotes('');
    setFormStatus('Confirmed');
    setFormError(null);
  };

  const closeModal = () => {
    setEditingApt(null);
    setCreatingOpen(false);
    setFormError(null);
  };

  const modalService = useMemo(
    () => services.find((s) => s.id === formServiceId),
    [services, formServiceId],
  );

  const modalSpecialistsForService = useMemo(() => {
    if (!formServiceId) return specialists;
    const matching = specialists.filter((sp) => sp.serviceIds.includes(formServiceId));
    return matching.length > 0 ? matching : specialists;
  }, [specialists, formServiceId]);

  const modalSpecialist = useMemo(
    () => specialists.find((sp) => sp.id === formSpecialistId),
    [specialists, formSpecialistId],
  );

  const modalSlots = useMemo(() => {
    if (!modalService || !modalSpecialist || !formDate) return [];
    return getAvailableTimeSlots({
      date: formDate,
      service: modalService,
      specialist: modalSpecialist,
      appointments,
      excludeAppointmentId: editingApt?.id,
      ignoreSpecialistAvailabilityFlag: true,
      referenceNow: new Date(`${formDate}T00:00:00`),
    });
  }, [modalService, modalSpecialist, formDate, appointments, editingApt?.id]);

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const validation = validateBookingForm({
      serviceId: formServiceId,
      specialistId: formSpecialistId,
      date: formDate,
      time: formTime,
      clientName: formName,
      clientPhone: formPhone,
    });

    if (!validation.valid) {
      const firstErr = Object.values(validation.errors)[0];
      setFormError(firstErr ?? 'Перевірте коректність полів.');
      return;
    }

    if (editingApt) {
      const res = onUpdateAppointment({
        id: editingApt.id,
        serviceId: formServiceId,
        specialistId: formSpecialistId,
        date: formDate,
        time: formTime,
        clientName: formName,
        clientPhone: formPhone,
        notes: formNotes,
        status: formStatus,
      });
      if (!res.ok) {
        setFormError(res.error);
        return;
      }
      closeModal();
    } else {
      const res = onCreateAppointment({
        serviceId: formServiceId,
        specialistId: formSpecialistId,
        date: formDate,
        time: formTime,
        clientName: formName,
        clientPhone: formPhone,
        notes: formNotes,
      });
      if (!res.ok) {
        setFormError(res.error);
        return;
      }
      closeModal();
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Пошук записів"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Пошук за клієнтом, телефоном, кодом або послугою..."
              className="w-full pl-9 pr-3.5 py-2 text-sm border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-[#1E3A8A]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Фільтр за майстром"
              value={specialistFilter}
              onChange={(e) => setSpecialistFilter(e.target.value)}
              className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-2 focus:outline-[#1E3A8A] cursor-pointer"
            >
              <option value="All">Усі майстри</option>
              {specialists.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.name}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <List className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Таблиця</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  viewMode === 'calendar'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Календар</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                downloadAppointmentsCsv(filteredAppointments, services, specialists)
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Експорт CSV</span>
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Новий запис</span>
            </button>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div
            role="tablist"
            aria-label="Фільтр записів за статусом"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
          >
            {STATUS_OPTIONS.map((statusOpt) => {
              const active = statusFilter === statusOpt;
              const label = statusOpt === 'All' ? 'Усі статуси' : STATUS_LABELS_RU[statusOpt];
              return (
                <button
                  key={statusOpt}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(statusOpt)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-slate-500">
            Знайдено записів:{' '}
            <span className="font-mono font-semibold text-slate-800 tabular-nums">
              {filteredAppointments.length}
            </span>
          </span>
        </div>
      </div>

      {/* Main View */}
      {viewMode === 'calendar' ? (
        <AppointmentCalendar
          appointments={filteredAppointments}
          services={services}
          specialists={specialists}
          onEditAppointment={openEditModal}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {filteredAppointments.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm text-slate-600">
                За обраними параметрами записів не знайдено.
              </p>
              {(search || statusFilter !== 'All' || specialistFilter !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('All');
                    setSpecialistFilter('All');
                  }}
                  className="mt-3 px-4 py-2 text-xs font-semibold text-[#1E3A8A] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Скинути фільтри
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                    <th className="py-3 px-4 font-medium">Код</th>
                    <th className="py-3 px-4 font-medium">Дата та час</th>
                    <th className="py-3 px-4 font-medium">Клієнт</th>
                    <th className="py-3 px-4 font-medium">Послуга</th>
                    <th className="py-3 px-4 font-medium">Майстер</th>
                    <th className="py-3 px-4 font-medium text-right">Сума</th>
                    <th className="py-3 px-4 font-medium">Статус</th>
                    <th className="py-3 px-4 font-medium text-right">Дії</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAppointments.map((apt) => {
                    const service = serviceMap.get(apt.serviceId);
                    const specialist = specialistMap.get(apt.specialistId);
                    return (
                      <tr key={apt.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                          {apt.bookingCode}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                            {formatDateRu(apt.date)}
                          </div>
                          <div className="font-mono text-xs text-slate-500 tabular-nums">
                            {apt.time} · {formatDuration(apt.durationMinutes)}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-900">{apt.clientName}</div>
                          <div className="text-xs font-mono text-slate-500 tabular-nums">
                            {apt.clientPhone}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-800">
                          {service?.name ?? 'Видалена послуга'}
                        </td>
                        <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                          {specialist?.name ?? 'Спеціаліст'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                          {formatPriceRub(apt.price)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <select
                            aria-label={`Змінити статус запису ${apt.bookingCode}`}
                            value={apt.status}
                            onChange={(e) =>
                              onUpdateStatus(apt.id, e.target.value as AppointmentStatus)
                            }
                            className={`text-xs font-semibold bg-white border border-slate-200 rounded-md px-2.5 py-1.5 focus:outline-2 focus:outline-[#1E3A8A] cursor-pointer ${STATUS_TEXT_CLASS[apt.status]}`}
                          >
                            {(
                              ['New', 'Confirmed', 'Completed', 'Cancelled'] as AppointmentStatus[]
                            ).map((st) => (
                              <option key={st} value={st} className="text-slate-900">
                                {STATUS_LABELS_RU[st]}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditModal(apt)}
                              aria-label={`Редагувати запис ${apt.bookingCode}`}
                              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" aria-hidden="true" />
                            </button>
                            {apt.status !== 'Cancelled' && apt.status !== 'Completed' && (
                              <button
                                type="button"
                                onClick={() => onUpdateStatus(apt.id, 'Cancelled')}
                                aria-label={`Скасувати запис ${apt.bookingCode}`}
                                className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              >
                                <XCircle className="w-4 h-4" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Edit / Create Appointment Modal */}
      <Modal
        open={Boolean(editingApt || creatingOpen)}
        onClose={closeModal}
        title={editingApt ? `Запис ${editingApt.bookingCode}` : 'Новий запис'}
        description={
          editingApt
            ? 'Змініть дані клієнта, статус або перенесіть візит із перевіркою перетинів.'
            : 'Створення бронювання адміністратором із контролем зайнятості.'
        }
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSaveModal} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="apt-modal-service"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Послуга
              </label>
              <select
                id="apt-modal-service"
                value={formServiceId}
                onChange={(e) => {
                  const nextSrvId = e.target.value;
                  setFormServiceId(nextSrvId);
                  const firstMatch = specialists.find((sp) =>
                    sp.serviceIds.includes(nextSrvId),
                  );
                  if (firstMatch && !firstMatch.serviceIds.includes(formServiceId)) {
                    setFormSpecialistId(firstMatch.id);
                  }
                }}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({formatPriceRub(s.price)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="apt-modal-specialist"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Спеціаліст
              </label>
              <select
                id="apt-modal-specialist"
                value={formSpecialistId}
                onChange={(e) => setFormSpecialistId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
              >
                {modalSpecialistsForService.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="apt-modal-date"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Дата візиту
              </label>
              <input
                id="apt-modal-date"
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
              />
            </div>

            <div>
              <label
                htmlFor="apt-modal-time"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Час початку
              </label>
              <input
                id="apt-modal-time"
                type="time"
                value={formTime}
                onChange={(e) => setFormTime(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
              />
            </div>
          </div>

          {modalSlots.length > 0 && (
            <div>
              <div className="text-xs text-slate-500 mb-1.5">
                Вільні інтервали майстра на обраний день:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {modalSlots
                  .filter((sl) => sl.available)
                  .slice(0, 12)
                  .map((sl) => (
                    <button
                      key={sl.time}
                      type="button"
                      onClick={() => setFormTime(sl.time)}
                      className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-colors cursor-pointer ${
                        formTime === sl.time
                          ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {sl.time}
                    </button>
                  ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="apt-modal-client"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Імʼя клієнта
              </label>
              <input
                id="apt-modal-client"
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
              />
            </div>
            <div>
              <label
                htmlFor="apt-modal-phone"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Телефон
              </label>
              <input
                id="apt-modal-phone"
                type="tel"
                value={formPhone}
                onChange={(e) => setFormPhone(formatPhoneInput(e.target.value))}
                placeholder="+380 (67) 123-45-67"
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
              />
            </div>
          </div>

          {editingApt && (
            <div>
              <label
                htmlFor="apt-modal-status"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Статус запису
              </label>
              <select
                id="apt-modal-status"
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as AppointmentStatus)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
              >
                {(['New', 'Confirmed', 'Completed', 'Cancelled'] as AppointmentStatus[]).map(
                  (st) => (
                    <option key={st} value={st}>
                      {STATUS_LABELS_RU[st]}
                    </option>
                  ),
                )}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="apt-modal-notes"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Коментар
            </label>
            <textarea
              id="apt-modal-notes"
              rows={2}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
            />
          </div>

          {formError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700"
            >
              {formError}
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Скасувати
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
            >
              {editingApt ? 'Зберегти зміни' : 'Створити запис'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
