import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CalendarCheck, CheckCircle2, Clock } from 'lucide-react';
import { Appointment, BookingInput, Service, Specialist } from '../types';
import {
  getAvailableTimeSlots,
  getEligibleSpecialists,
  getUpcomingDates,
} from '../utils/availability';
import {
  formatDateRu,
  formatDuration,
  formatExperienceYears,
  formatPriceRub,
  formatShortDateButton,
} from '../utils/formatters';
import { formatPhoneInput, validateBookingForm } from '../utils/validation';
import { BookingResult } from '../services/bookingService';
import { SpecialistAvatar } from '../components/SpecialistAvatar';

interface BookingPageProps {
  services: Service[];
  specialists: Specialist[];
  appointments: Appointment[];
  initialServiceId?: string;
  initialSpecialistId?: string;
  onCreateBooking: (input: BookingInput) => BookingResult;
  onBackHome: () => void;
  onOpenAdmin: () => void;
}

export const BookingPage: React.FC<BookingPageProps> = ({
  services,
  specialists,
  appointments,
  initialServiceId,
  initialSpecialistId,
  onCreateBooking,
  onBackHome,
  onOpenAdmin,
}) => {
  const upcomingDates = useMemo(() => getUpcomingDates(14), []);

  const [serviceId, setServiceId] = useState<string>(() => {
    if (initialServiceId && services.some((s) => s.id === initialServiceId)) {
      return initialServiceId;
    }
    if (initialSpecialistId) {
      const sp = specialists.find((item) => item.id === initialSpecialistId);
      if (sp && sp.serviceIds[0]) return sp.serviceIds[0];
    }
    return services[0]?.id ?? '';
  });

  const eligibleSpecialists = useMemo(
    () => getEligibleSpecialists(specialists, serviceId || null, true),
    [specialists, serviceId],
  );

  const [specialistId, setSpecialistId] = useState<string>(() => {
    if (
      initialSpecialistId &&
      eligibleSpecialists.some((sp) => sp.id === initialSpecialistId)
    ) {
      return initialSpecialistId;
    }
    return eligibleSpecialists[0]?.id ?? '';
  });

  useEffect(() => {
    if (!eligibleSpecialists.some((sp) => sp.id === specialistId)) {
      setSpecialistId(eligibleSpecialists[0]?.id ?? '');
    }
  }, [eligibleSpecialists, specialistId]);

  const [selectedDate, setSelectedDate] = useState<string>(upcomingDates[0]);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedAppointment, setConfirmedAppointment] = useState<Appointment | null>(null);

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId),
    [services, serviceId],
  );

  const selectedSpecialist = useMemo(
    () => specialists.find((sp) => sp.id === specialistId),
    [specialists, specialistId],
  );

  const allSlots = useMemo(() => {
    if (!selectedService || !selectedSpecialist || !selectedDate) return [];
    return getAvailableTimeSlots({
      date: selectedDate,
      service: selectedService,
      specialist: selectedSpecialist,
      appointments,
      stepMinutes: 30,
    });
  }, [selectedService, selectedSpecialist, selectedDate, appointments]);

  const availableSlots = useMemo(() => allSlots.filter((s) => s.available), [allSlots]);
  const occupiedCount = useMemo(
    () => allSlots.filter((s) => !s.available && s.reason === 'Зайнято').length,
    [allSlots],
  );

  useEffect(() => {
    if (selectedTime && !availableSlots.some((s) => s.time === selectedTime)) {
      setSelectedTime('');
    }
  }, [availableSlots, selectedTime]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateBookingForm({
      serviceId,
      specialistId,
      date: selectedDate,
      time: selectedTime,
      clientName,
      clientPhone,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setSubmitError('Будь ласка, заповніть усі обовʼязкові поля та оберіть час.');
      return;
    }

    const result = onCreateBooking({
      serviceId,
      specialistId,
      date: selectedDate,
      time: selectedTime,
      clientName,
      clientPhone,
      notes,
    });

    if (!result.ok) {
      setSubmitError(result.error);
      if (result.fieldErrors) setFieldErrors(result.fieldErrors);
      return;
    }

    setFieldErrors({});
    setConfirmedAppointment(result.appointment);
  };

  const resetForAnotherBooking = () => {
    setConfirmedAppointment(null);
    setSelectedTime('');
    setClientName('');
    setClientPhone('');
    setNotes('');
    setFieldErrors({});
    setSubmitError(null);
  };

  if (confirmedAppointment) {
    const bookedService = services.find((s) => s.id === confirmedAppointment.serviceId);
    const bookedSpecialist = specialists.find(
      (sp) => sp.id === confirmedAppointment.specialistId,
    );

    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-8 py-12 lg:py-16">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10">
          <div className="flex items-center gap-3 text-emerald-700">
            <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span className="text-sm font-semibold">Бронювання підтверджено</span>
          </div>

          <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Чекаємо на ваш візит, {confirmedAppointment.clientName}
          </h1>
          <p className="mt-2 text-slate-600">
            Запис збережено, і він одразу зʼявився в адміністративному журналі студії.
          </p>

          <dl className="mt-8 border-t border-slate-200 divide-y divide-slate-100 text-sm">
            <div className="py-3.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500">Код бронювання</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                {confirmedAppointment.bookingCode}
              </dd>
            </div>
            <div className="py-3.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500">Послуга</dt>
              <dd className="font-medium text-slate-900 text-right">
                {bookedService?.name ?? 'Послуга'}
              </dd>
            </div>
            <div className="py-3.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500">Спеціаліст</dt>
              <dd className="font-medium text-slate-900 text-right">
                {bookedSpecialist?.name ?? 'Спеціаліст'}
              </dd>
            </div>
            <div className="py-3.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500">Дата та час</dt>
              <dd className="font-mono font-medium text-slate-900 tabular-nums text-right">
                {formatDateRu(confirmedAppointment.date)} · {confirmedAppointment.time}
              </dd>
            </div>
            <div className="py-3.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500">Тривалість і вартість</dt>
              <dd className="font-mono font-semibold text-slate-900 tabular-nums text-right">
                {formatDuration(confirmedAppointment.durationMinutes)} ·{' '}
                {formatPriceRub(confirmedAppointment.price)}
              </dd>
            </div>
            <div className="py-3.5 flex items-center justify-between gap-4">
              <dt className="text-slate-500">Телефон</dt>
              <dd className="font-mono text-slate-900 tabular-nums">
                {confirmedAppointment.clientPhone}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-5 py-3 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
            >
              Переглянути в адмін-панелі
            </button>
            <button
              type="button"
              onClick={resetForAnotherBooking}
              className="px-5 py-3 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Створити ще запис
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="px-4 py-3 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              На головну
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-8 lg:py-12">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Повернутися на головну</span>
          </button>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Онлайн-запис на візит
          </h1>
        </div>
        <p className="text-sm text-slate-500">
          Вільні вікна оновлюються автоматично з урахуванням зайнятості майстрів
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-8">
          {/* Step 1: Service */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-lg font-semibold text-slate-900">1. Оберіть послугу</h2>
              {fieldErrors.serviceId && (
                <span className="text-xs font-medium text-red-600">{fieldErrors.serviceId}</span>
              )}
            </div>

            {services.length === 0 ? (
              <p className="text-sm text-slate-500">Немає доступних послуг для запису.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {services.map((service) => {
                  const selected = service.id === serviceId;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => {
                        setServiceId(service.id);
                        setSelectedTime('');
                        setFieldErrors((prev) => ({ ...prev, serviceId: '' }));
                      }}
                      className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#1E3A8A] bg-blue-50/40'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs text-slate-500">
                          {service.category} · {formatDuration(service.durationMinutes)}
                        </span>
                        <span className="text-sm font-bold text-slate-900 font-mono tabular-nums whitespace-nowrap">
                          {formatPriceRub(service.price)}
                        </span>
                      </div>
                      <div className="mt-1.5 font-semibold text-sm text-slate-900">
                        {service.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Step 2: Specialist */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-lg font-semibold text-slate-900">2. Оберіть спеціаліста</h2>
              {fieldErrors.specialistId && (
                <span className="text-xs font-medium text-red-600">{fieldErrors.specialistId}</span>
              )}
            </div>

            {eligibleSpecialists.length === 0 ? (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-600">
                Для обраної послуги наразі немає доступних спеціалістів. Оберіть іншу послугу або змініть доступність майстра в адмін-панелі.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {eligibleSpecialists.map((sp) => {
                  const selected = sp.id === specialistId;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => {
                        setSpecialistId(sp.id);
                        setSelectedTime('');
                        setFieldErrors((prev) => ({ ...prev, specialistId: '' }));
                      }}
                      className={`flex items-center gap-3.5 text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#1E3A8A] bg-blue-50/40'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-slate-200">
                        <SpecialistAvatar src={sp.avatarUrl} name={sp.name} className="w-12 h-12" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-slate-900 truncate">
                          {sp.name}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {sp.role} · {formatExperienceYears(sp.experienceYears)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Step 3: Date & Time */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h2 className="text-lg font-semibold text-slate-900">3. Оберіть дату та час</h2>
              <div className="flex items-center gap-2">
                <label htmlFor="booking-date-input" className="text-xs text-slate-500">
                  Інша дата:
                </label>
                <input
                  id="booking-date-input"
                  type="date"
                  min={upcomingDates[0]}
                  value={selectedDate}
                  onChange={(e) => {
                    if (e.target.value) {
                      setSelectedDate(e.target.value);
                      setSelectedTime('');
                    }
                  }}
                  className="px-2.5 py-1.5 text-xs font-mono border border-slate-200 rounded-lg text-slate-800 bg-white focus:outline-2 focus:outline-[#1E3A8A]"
                />
              </div>
            </div>

            {/* Quick 7-day strip */}
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mb-6">
              {upcomingDates.slice(0, 7).map((dateISO) => {
                const { top, day, month } = formatShortDateButton(dateISO);
                const active = selectedDate === dateISO;
                return (
                  <button
                    key={dateISO}
                    type="button"
                    onClick={() => {
                      setSelectedDate(dateISO);
                      setSelectedTime('');
                    }}
                    className={`py-2.5 px-2 rounded-lg border text-center transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className={`text-[11px] ${active ? 'text-blue-100' : 'text-slate-500'}`}>
                      {top}
                    </div>
                    <div className="text-base font-bold font-mono tabular-nums mt-0.5">{day}</div>
                    <div className={`text-[11px] ${active ? 'text-blue-100' : 'text-slate-500'}`}>
                      {month}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-4 mb-3">
              <span className="text-sm font-medium text-slate-700">
                Доступні інтервали на {formatDateRu(selectedDate)}
              </span>
              {fieldErrors.time && (
                <span className="text-xs font-medium text-red-600">{fieldErrors.time}</span>
              )}
            </div>

            {!selectedService || !selectedSpecialist ? (
              <p className="text-sm text-slate-500">
                Спочатку оберіть послугу та спеціаліста.
              </p>
            ) : availableSlots.length === 0 ? (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-600">
                На {formatDateRu(selectedDate)} у майстра {selectedSpecialist.name} немає вільних вікон для послуги тривалістю {formatDuration(selectedService.durationMinutes)}. Спробуйте обрати інший день.
              </div>
            ) : (
              <>
                <div
                  data-testid="available-time-slots"
                  className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5"
                >
                  {availableSlots.map((slot) => {
                    const active = selectedTime === slot.time;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => {
                          setSelectedTime(slot.time);
                          setFieldErrors((prev) => ({ ...prev, time: '' }));
                        }}
                        className={`py-2.5 px-3 rounded-lg border text-sm font-mono font-medium tabular-nums transition-colors cursor-pointer ${
                          active
                            ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400'
                        }`}
                      >
                        {slot.time}
                      </button>
                    );
                  })}
                </div>
                {occupiedCount > 0 && (
                  <p className="mt-3 text-xs text-slate-500">
                    Автоматично приховано вже зайнятих інтервалів:{' '}
                    <span className="font-mono tabular-nums font-medium">{occupiedCount}</span>
                  </p>
                )}
              </>
            )}
          </div>

          {/* Step 4: Client Info */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">4. Контактні дані</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="booking-client-name"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Ваше імʼя
                </label>
                <input
                  id="booking-client-name"
                  type="text"
                  value={clientName}
                  onChange={(e) => {
                    setClientName(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, clientName: '' }));
                  }}
                  placeholder="Наприклад, Олексій Мельник"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-[#1E3A8A]"
                />
                {fieldErrors.clientName && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.clientName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-client-phone"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Номер телефону
                </label>
                <input
                  id="booking-client-phone"
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => {
                    setClientPhone(formatPhoneInput(e.target.value));
                    setFieldErrors((prev) => ({ ...prev, clientPhone: '' }));
                  }}
                  placeholder="+380 (67) 123-45-67"
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-[#1E3A8A]"
                />
                {fieldErrors.clientPhone && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.clientPhone}</p>
                )}
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="booking-client-notes"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Коментар до запису (необовʼязково)
              </label>
              <textarea
                id="booking-client-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Побажання щодо процедури або уточнення"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-[#1E3A8A]"
              />
            </div>

            {submitError && (
              <div
                role="alert"
                className="mt-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
              >
                {submitError}
              </div>
            )}
          </div>
        </div>

        {/* Summary Column */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 pb-4 border-b border-slate-200">
            <CalendarCheck className="w-4 h-4 text-[#1E3A8A]" aria-hidden="true" />
            <span>Деталі вашого запису</span>
          </div>

          <dl className="mt-4 space-y-3.5 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Послуга</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {selectedService ? selectedService.name : 'Не обрана'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Спеціаліст</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {selectedSpecialist ? selectedSpecialist.name : 'Не обраний'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Дата та час</dt>
              <dd className="mt-0.5 font-mono tabular-nums font-medium text-slate-900">
                {selectedDate ? formatDateRu(selectedDate) : '—'}
                {selectedTime ? ` о ${selectedTime}` : ' · час не обрано'}
              </dd>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <dt className="text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Тривалість</span>
              </dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900">
                {selectedService ? formatDuration(selectedService.durationMinutes) : '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Разом до сплати</dt>
              <dd className="text-lg font-bold font-mono tabular-nums text-slate-900">
                {selectedService ? formatPriceRub(selectedService.price) : '—'}
              </dd>
            </div>
          </dl>

          <button
            type="submit"
            className="mt-6 w-full py-3.5 px-5 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
          >
            Підтвердити запис
          </button>
        </aside>
      </form>
    </section>
  );
};
