import { useCallback, useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { Header, ClientView } from './components/Header';
import { Sidebar, AdminTab } from './components/Sidebar';
import { Modal } from './components/Modal';
import { HomePage } from './pages/HomePage';
import { BookingPage } from './pages/BookingPage';
import { DashboardPage } from './pages/DashboardPage';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { ServicesPage } from './pages/ServicesPage';
import { SpecialistsPage } from './pages/SpecialistsPage';
import {
  loadStudioState,
  resetStudioState,
  saveStudioState,
} from './services/storageService';
import {
  deleteServiceInState,
  toggleSpecialistAvailabilityInState,
  updateAppointmentInState,
  updateAppointmentStatusInState,
  UpdateAppointmentPayload,
  upsertServiceInState,
  upsertSpecialistInState,
} from './services/appointmentService';
import { BookingResult, createBookingInState } from './services/bookingService';
import {
  AppointmentStatus,
  BookingInput,
  Service,
  Specialist,
  StudioState,
} from './types';

type AppMode = 'client' | 'admin';

const ADMIN_TAB_TITLES: Record<AdminTab, string> = {
  dashboard: 'Огляд',
  appointments: 'Записи',
  services: 'Послуги',
  specialists: 'Майстри',
};

export default function App() {
  const [state, setState] = useState<StudioState>(() => loadStudioState());
  const [mode, setMode] = useState<AppMode>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('mode') === 'admin') return 'admin';
    }
    return 'client';
  });
  const [clientView, setClientView] = useState<ClientView>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'booking';
    }
    return 'home';
  });
  const [adminTab, setAdminTab] = useState<AdminTab>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const [bookingPreset, setBookingPreset] = useState<{
    serviceId?: string;
    specialistId?: string;
  }>({});

  useEffect(() => {
    saveStudioState(state);
  }, [state]);

  const handleNavigateClient = useCallback((view: ClientView, sectionId?: string) => {
    setMode('client');
    setClientView(view);
    if (view === 'home' && sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleStartBooking = useCallback(
    (preset?: { serviceId?: string; specialistId?: string }) => {
      setBookingPreset(preset ?? {});
      setMode('client');
      setClientView('booking');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  const handleCreateBooking = useCallback(
    (input: BookingInput): BookingResult => {
      const result = createBookingInState(state, input);
      if (result.ok) {
        setState(result.state);
      }
      return result;
    },
    [state],
  );

  const handleAdminCreateAppointment = useCallback(
    (input: BookingInput): BookingResult => {
      const result = createBookingInState(state, input, {
        allowUnavailableSpecialist: true,
        status: 'Confirmed',
      });
      if (result.ok) {
        setState(result.state);
      }
      return result;
    },
    [state],
  );

  const handleUpdateStatus = useCallback(
    (appointmentId: string, status: AppointmentStatus) => {
      setState((prev) => updateAppointmentStatusInState(prev, appointmentId, status));
    },
    [],
  );

  const handleUpdateAppointment = useCallback(
    (payload: UpdateAppointmentPayload): { ok: true } | { ok: false; error: string } => {
      const result = updateAppointmentInState(state, payload);
      if (!result.ok) {
        return { ok: false, error: result.error };
      }
      setState(result.state);
      return { ok: true };
    },
    [state],
  );

  const handleSaveService = useCallback(
    (service: Omit<Service, 'id'> & { id?: string }) => {
      setState((prev) => upsertServiceInState(prev, service));
    },
    [],
  );

  const handleDeleteService = useCallback((serviceId: string) => {
    setState((prev) => deleteServiceInState(prev, serviceId));
  }, []);

  const handleSaveSpecialist = useCallback(
    (specialist: Omit<Specialist, 'id'> & { id?: string }) => {
      setState((prev) => upsertSpecialistInState(prev, specialist));
    },
    [],
  );

  const handleToggleSpecialistAvailability = useCallback((specialistId: string) => {
    setState((prev) => toggleSpecialistAvailabilityInState(prev, specialistId));
  }, []);

  const handleConfirmResetDemo = useCallback(() => {
    const fresh = resetStudioState();
    setState(fresh);
    setResetConfirmOpen(false);
  }, []);

  if (mode === 'admin') {
    const activeAppointmentsCount = state.appointments.filter(
      (a) => a.status === 'New' || a.status === 'Confirmed',
    ).length;

    return (
      <div className="min-h-screen bg-[#F8F9FA] flex">
        <Sidebar
          activeTab={adminTab}
          onSelectTab={setAdminTab}
          onBackToSite={() => {
            setMode('client');
            setClientView('home');
          }}
          onRequestResetDemo={() => setResetConfirmOpen(true)}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          counts={{
            activeAppointments: activeAppointmentsCount,
            services: state.services.length,
            specialists: state.specialists.length,
          }}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          {/* Admin Top Bar */}
          <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Відкрити навігацію панелі"
                className="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <Menu className="w-5 h-5" aria-hidden="true" />
              </button>
              <nav aria-label="Хлібні крихти" className="text-sm flex items-center gap-2">
                <span className="text-slate-500">Адмін-панель</span>
                <span className="text-slate-300" aria-hidden="true">
                  /
                </span>
                <span className="font-semibold text-slate-900">
                  {ADMIN_TAB_TITLES[adminTab]}
                </span>
              </nav>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handleStartBooking()}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Форма запису клієнта
              </button>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
            {adminTab === 'dashboard' && (
              <DashboardPage
                state={state}
                onUpdateStatus={handleUpdateStatus}
                onOpenAppointments={() => setAdminTab('appointments')}
              />
            )}

            {adminTab === 'appointments' && (
              <AppointmentsPage
                appointments={state.appointments}
                services={state.services}
                specialists={state.specialists}
                onUpdateStatus={handleUpdateStatus}
                onUpdateAppointment={handleUpdateAppointment}
                onCreateAppointment={handleAdminCreateAppointment}
              />
            )}

            {adminTab === 'services' && (
              <ServicesPage
                services={state.services}
                specialists={state.specialists}
                onSaveService={handleSaveService}
                onDeleteService={handleDeleteService}
              />
            )}

            {adminTab === 'specialists' && (
              <SpecialistsPage
                specialists={state.specialists}
                services={state.services}
                onSaveSpecialist={handleSaveSpecialist}
                onToggleAvailability={handleToggleSpecialistAvailability}
              />
            )}
          </main>
        </div>

        {/* Reset Demo Confirmation Modal */}
        <Modal
          open={resetConfirmOpen}
          onClose={() => setResetConfirmOpen(false)}
          title="Скинути демо-дані?"
          description="Усі створені записи, зміни послуг і майстрів будуть замінені початковим демо-набором."
          maxWidthClass="max-w-md"
        >
          <p className="text-sm text-slate-700">
            Дані в локальному сховищі браузера повернуться до початкового стану.
          </p>
          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setResetConfirmOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              Скасувати
            </button>
            <button
              type="button"
              onClick={handleConfirmResetDemo}
              className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
            >
              Скинути дані
            </button>
          </div>
        </Modal>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col">
      <Header
        currentView={clientView}
        onNavigateClient={handleNavigateClient}
        onOpenAdmin={() => {
          setMode('admin');
          setAdminTab('dashboard');
          window.scrollTo({ top: 0 });
        }}
      />

      <main className="flex-1">
        {clientView === 'home' ? (
          <HomePage
            services={state.services}
            specialists={state.specialists}
            onStartBooking={handleStartBooking}
            onOpenAdmin={() => {
              setMode('admin');
              setAdminTab('dashboard');
              window.scrollTo({ top: 0 });
            }}
          />
        ) : (
          <BookingPage
            key={`${bookingPreset.serviceId ?? ''}-${bookingPreset.specialistId ?? ''}`}
            services={state.services}
            specialists={state.specialists}
            appointments={state.appointments}
            initialServiceId={bookingPreset.serviceId}
            initialSpecialistId={bookingPreset.specialistId}
            onCreateBooking={handleCreateBooking}
            onBackHome={() => handleNavigateClient('home')}
            onOpenAdmin={() => {
              setMode('admin');
              setAdminTab('appointments');
              window.scrollTo({ top: 0 });
            }}
          />
        )}
      </main>
    </div>
  );
}
