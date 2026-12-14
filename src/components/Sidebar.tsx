import React from 'react';
import {
  ArrowUpRight,
  Briefcase,
  CalendarDays,
  LayoutDashboard,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';

export type AdminTab = 'dashboard' | 'appointments' | 'services' | 'specialists';

interface SidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onBackToSite: () => void;
  onRequestResetDemo: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  counts: {
    activeAppointments: number;
    services: number;
    specialists: number;
  };
}

const NAV_ITEMS: {
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Огляд', icon: LayoutDashboard },
  { id: 'appointments', label: 'Записи', icon: CalendarDays },
  { id: 'services', label: 'Послуги', icon: Briefcase },
  { id: 'specialists', label: 'Майстри', icon: Users },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  onBackToSite,
  onRequestResetDemo,
  mobileOpen,
  onCloseMobile,
  counts,
}) => {
  const getCount = (id: AdminTab): number | null => {
    if (id === 'appointments') return counts.activeAppointments;
    if (id === 'services') return counts.services;
    if (id === 'specialists') return counts.specialists;
    return null;
  };

  const content = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-64">
      <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToSite}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap cursor-pointer"
        >
          StudioFlow
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Закрити бічну панель"
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <nav aria-label="Розділи адмін-панелі" className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          const count = getCount(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                active
                  ? 'bg-slate-100 text-slate-900 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 ${active ? 'text-[#1E3A8A]' : 'text-slate-400'}`}
                />
                <span>{item.label}</span>
              </span>
              {count !== null && (
                <span className="text-xs font-mono tabular-nums text-slate-500">{count}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200 space-y-1.5">
        <button
          type="button"
          onClick={onBackToSite}
          className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
        >
          <span>На сайт студії</span>
          <ArrowUpRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onRequestResetDemo}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Скинути демо-дані</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{content}</aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-slate-900/40"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseMobile();
          }}
        >
          {content}
        </div>
      )}
    </>
  );
};
