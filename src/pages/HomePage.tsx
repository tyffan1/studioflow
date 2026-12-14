import React, { useMemo, useState } from 'react';
import { ArrowRight, Clock, MapPin, Phone } from 'lucide-react';
import { STUDIO_INFO } from '../data/demoData';
import { Service, Specialist } from '../types';
import { formatDuration, formatExperienceYears, formatPriceRub } from '../utils/formatters';
import { SpecialistAvatar } from '../components/SpecialistAvatar';

interface HomePageProps {
  services: Service[];
  specialists: Specialist[];
  onStartBooking: (preset?: { serviceId?: string; specialistId?: string }) => void;
  onOpenAdmin: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  services,
  specialists,
  onStartBooking,
  onOpenAdmin,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Усі');
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(services.map((s) => s.category)));
    return ['Усі', ...unique];
  }, [services]);

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'Усі') return services;
    return services.filter((s) => s.category === selectedCategory);
  }, [services, selectedCategory]);

  const serviceNameById = useMemo(
    () => new Map(services.map((s) => [s.id, s.name])),
    [services],
  );

  return (
    <div id="top" className="bg-[#F8F9FA]">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-4">
                {STUDIO_INFO.city}, {STUDIO_INFO.address} · {STUDIO_INFO.workingHours}
              </p>
              <h1 className="text-[clamp(2.15rem,4vw,3.5rem)] font-bold tracking-tight text-slate-900 leading-[1.08] max-w-xl">
                Спокійний сервіс і точний онлайн-запис до вашого майстра
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                {STUDIO_INFO.description}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onStartBooking()}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
              >
                <span>Записатися онлайн</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href="#services"
                className="px-1 sm:px-4 py-3 text-sm font-semibold text-slate-700 hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Дивитися послуги та ціни
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] lg:min-h-[400px] rounded-xl overflow-hidden border border-slate-200 bg-slate-200">
              {heroImageFailed ? (
                <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center p-8 text-center bg-slate-100 text-slate-500">
                  <span className="text-lg font-semibold text-slate-800">{STUDIO_INFO.name}</span>
                  <span className="text-sm mt-1">{STUDIO_INFO.tagline}</span>
                </div>
              ) : (
                <img
                  src={`${import.meta.env.BASE_URL}src/assets/images/hero_studio_interior_1797237597387.jpg`}
                  alt="Інтерʼєр студії StudioFlow: стійка з травертину та зона очікування"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImageFailed(true)}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          </div>
        </div>

        {/* 4-column studio summary strip below hero */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {services.length}
            </div>
            <div className="text-sm text-slate-600 mt-1">Актуальних програм догляду</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
              {specialists.filter((s) => s.available).length}
            </div>
            <div className="text-sm text-slate-600 mt-1">Майстри приймають зараз</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums">30 хв</div>
            <div className="text-sm text-slate-600 mt-1">Крок сітки з контролем перетинів</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums">10:00–21:00</div>
            <div className="text-sm text-slate-600 mt-1">Графік роботи без вихідних</div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="bg-white border-y border-slate-200 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Послуги та вартість
              </h2>
              <p className="text-slate-600 mt-2 max-w-2xl">
                Фіксована тривалість і прозора ціна. Оберіть процедуру, щоб одразу перейти до підбору вільного часу.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Фільтр послуг за категоріями"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start"
            >
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredServices.length === 0 ? (
            <div className="py-12 text-center border border-slate-200 rounded-xl bg-slate-50">
              <p className="text-slate-600">У цій категорії поки що немає послуг.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredServices.map((service, idx) => (
                <article
                  key={service.id}
                  className="flex flex-col justify-between p-6 bg-white border border-slate-200 rounded-xl hover:border-slate-300 transition-colors"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-xs font-medium text-slate-500">
                        {String(idx + 1).padStart(2, '0')}. {service.category} ·{' '}
                        <span className="font-mono tabular-nums">
                          {formatDuration(service.durationMinutes)}
                        </span>
                      </span>
                      <span className="text-lg font-bold text-slate-900 font-mono tabular-nums whitespace-nowrap">
                        {formatPriceRub(service.price)}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-lg font-semibold text-slate-900">
                      {service.name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <span className="text-xs text-slate-500">
                      Майстрів за профілем:{' '}
                      <span className="font-mono tabular-nums text-slate-700 font-medium">
                        {
                          specialists.filter(
                            (sp) => sp.available && sp.serviceIds.includes(service.id),
                          ).length
                        }
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onStartBooking({ serviceId: service.id })}
                      className="px-4 py-2 text-xs font-semibold text-[#1E3A8A] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Обрати послугу
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Specialists Section */}
      <section id="specialists" className="py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Команда спеціалістів
            </h2>
            <p className="text-slate-600 mt-2 max-w-2xl">
              Кожен майстер працює за власним розкладом і веде профільні напрями. Оберіть спеціаліста для запису на зручний день.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {specialists.map((specialist) => {
              const linkedNames = specialist.serviceIds
                .map((id) => serviceNameById.get(id))
                .filter(Boolean);

              return (
                <article
                  key={specialist.id}
                  className="flex flex-col justify-between bg-white border border-slate-200 rounded-xl overflow-hidden"
                >
                  <div>
                    <div className="aspect-square overflow-hidden bg-slate-100 border-b border-slate-200">
                      <SpecialistAvatar
                        src={specialist.avatarUrl}
                        name={specialist.name}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="p-5">
                      <div className="text-xs text-slate-500">
                        {specialist.role} · {formatExperienceYears(specialist.experienceYears)}
                      </div>
                      <h3 className="mt-1.5 text-lg font-semibold text-slate-900">
                        {specialist.name}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                        {specialist.bio}
                      </p>

                      {linkedNames.length > 0 && (
                        <p className="mt-3 text-xs text-slate-500 leading-relaxed">
                          Напрями: {linkedNames.join(' · ')}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      {specialist.available
                        ? `${specialist.workStart}–${specialist.workEnd}`
                        : 'Запис призупинено'}
                    </span>
                    <button
                      type="button"
                      disabled={!specialist.available || specialist.serviceIds.length === 0}
                      onClick={() => onStartBooking({ specialistId: specialist.id })}
                      className="px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 bg-[#1E3A8A] text-white hover:bg-[#1E40AF]"
                    >
                      Записатися
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* About & Conversion Section */}
      <section className="bg-white border-t border-slate-200 py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Як влаштований візит у {STUDIO_INFO.name}
            </h2>
            <p className="mt-3 text-slate-600 max-w-2xl leading-relaxed">
              Ми відмовилися від тривалих переписок у месенджерах: календар автоматично враховує тривалість кожної процедури та вже зайняті інтервали, тому обраний вами час гарантовано вільний.
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-slate-700">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{STUDIO_INFO.address}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{STUDIO_INFO.workingHours}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" aria-hidden="true" />
                <span className="font-mono tabular-nums">{STUDIO_INFO.phone}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:justify-end gap-3">
            <button
              type="button"
              onClick={() => onStartBooking()}
              className="px-6 py-3.5 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Обрати час візиту
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-5 py-3.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Відкрити адмін-панель
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-[#F8F9FA] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <span className="font-semibold text-slate-900">StudioFlow</span> · {STUDIO_INFO.tagline}
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onStartBooking()}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Онлайн-запис
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Адміністративна панель (демо)
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
