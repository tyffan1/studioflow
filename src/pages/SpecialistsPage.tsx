import React, { useMemo, useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { Service, Specialist } from '../types';
import { Modal } from '../components/Modal';
import { SpecialistAvatar } from '../components/SpecialistAvatar';
import { formatExperienceYears } from '../utils/formatters';
import { validateSpecialistForm } from '../utils/validation';

interface SpecialistsPageProps {
  specialists: Specialist[];
  services: Service[];
  onSaveSpecialist: (specialist: Omit<Specialist, 'id'> & { id?: string }) => void;
  onToggleAvailability: (specialistId: string) => void;
}

export const SpecialistsPage: React.FC<SpecialistsPageProps> = ({
  specialists,
  services,
  onSaveSpecialist,
  onToggleAvailability,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [experienceYears, setExperienceYears] = useState('5');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [available, setAvailable] = useState(true);
  const [workStart, setWorkStart] = useState('10:00');
  const [workEnd, setWorkEnd] = useState('20:00');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const serviceMap = useMemo(() => new Map(services.map((s) => [s.id, s.name])), [services]);

  const openAdd = () => {
    setEditingId(undefined);
    setName('');
    setRole('');
    setExperienceYears('4');
    setBio('');
    setAvatarUrl('');
    setServiceIds(services[0] ? [services[0].id] : []);
    setAvailable(true);
    setWorkStart('10:00');
    setWorkEnd('20:00');
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (sp: Specialist) => {
    setEditingId(sp.id);
    setName(sp.name);
    setRole(sp.role);
    setExperienceYears(String(sp.experienceYears));
    setBio(sp.bio);
    setAvatarUrl(sp.avatarUrl);
    setServiceIds([...sp.serviceIds]);
    setAvailable(sp.available);
    setWorkStart(sp.workStart);
    setWorkEnd(sp.workEnd);
    setErrors({});
    setModalOpen(true);
  };

  const toggleServiceLink = (id: string) => {
    setServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateSpecialistForm({
      name,
      role,
      experienceYears,
      serviceIds,
      workStart,
      workEnd,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    onSaveSpecialist({
      id: editingId,
      name: name.trim(),
      role: role.trim(),
      experienceYears: Math.round(Number(experienceYears)),
      bio: bio.trim() || 'Сертифікований спеціаліст студії.',
      avatarUrl: avatarUrl.trim(),
      serviceIds,
      available,
      workStart,
      workEnd,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Спеціалісти студії</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Налаштування доступності для запису, робочого часу та привʼязки до послуг
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Додати майстра</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {specialists.map((sp) => {
          const linkedServices = sp.serviceIds
            .map((id) => serviceMap.get(id))
            .filter(Boolean);

          return (
            <article
              key={sp.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 shrink-0">
                  <SpecialistAvatar src={sp.avatarUrl} name={sp.name} className="w-16 h-16" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-base text-slate-900">{sp.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {sp.role} · {formatExperienceYears(sp.experienceYears)} ·{' '}
                        <span className="font-mono tabular-nums">
                          {sp.workStart}–{sp.workEnd}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEdit(sp)}
                      aria-label={`Редагувати майстра ${sp.name}`}
                      className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">{sp.bio}</p>

                  <div className="mt-3 text-xs text-slate-500">
                    Послуги:{' '}
                    <span className="text-slate-800 font-medium">
                      {linkedServices.length > 0 ? linkedServices.join(' · ') : 'Не привʼязані'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <span
                  className={`text-xs font-semibold ${
                    sp.available ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  {sp.available ? 'Відкритий для онлайн-запису' : 'Запис призупинено'}
                </span>

                <button
                  type="button"
                  onClick={() => onToggleAvailability(sp.id)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    sp.available
                      ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      : 'border-[#1E3A8A] bg-[#1E3A8A] text-white hover:bg-[#1E40AF]'
                  }`}
                >
                  {sp.available ? 'Вимкнути запис' : 'Увімкнути запис'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Add / Edit Specialist Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Редагування спеціаліста' : 'Новий спеціаліст'}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="spec-modal-name"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Імʼя та прізвище
              </label>
              <input
                id="spec-modal-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Наприклад, Ірина Білова"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
            </div>

            <div>
              <label
                htmlFor="spec-modal-role"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Спеціалізація
              </label>
              <input
                id="spec-modal-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Наприклад, Стилістка-колористка"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
              />
              {errors.role && <p className="mt-1 text-xs text-red-600">{errors.role}</p>}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="spec-modal-exp"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Стаж (років)
              </label>
              <input
                id="spec-modal-exp"
                type="number"
                min={0}
                max={60}
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
              />
              {errors.experienceYears && (
                <p className="mt-1 text-xs text-red-600">{errors.experienceYears}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="spec-modal-start"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Початок зміни
              </label>
              <input
                id="spec-modal-start"
                type="time"
                value={workStart}
                onChange={(e) => setWorkStart(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
              />
            </div>

            <div>
              <label
                htmlFor="spec-modal-end"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Кінець зміни
              </label>
              <input
                id="spec-modal-end"
                type="time"
                value={workEnd}
                onChange={(e) => setWorkEnd(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
              />
            </div>
          </div>
          {errors.workHours && <p className="text-xs text-red-600">{errors.workHours}</p>}

          <div>
            <label
              htmlFor="spec-modal-bio"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Про спеціаліста
            </label>
            <textarea
              id="spec-modal-bio"
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
            />
          </div>

          <div>
            <div className="text-xs font-medium text-slate-700 mb-2">
              Привʼязані послуги
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2.5 border border-slate-200 rounded-lg bg-slate-50">
              {services.map((srv) => {
                const checked = serviceIds.includes(srv.id);
                return (
                  <label
                    key={srv.id}
                    className="flex items-center gap-2 text-xs text-slate-800 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleServiceLink(srv.id)}
                      className="rounded border-slate-300 text-[#1E3A8A] focus:ring-[#1E3A8A]"
                    />
                    <span>{srv.name}</span>
                  </label>
                );
              })}
            </div>
            {errors.serviceIds && (
              <p className="mt-1 text-xs text-red-600">{errors.serviceIds}</p>
            )}
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => setAvailable(e.target.checked)}
              className="rounded border-slate-300 text-[#1E3A8A] focus:ring-[#1E3A8A]"
            />
            <span>Спеціаліст доступний для онлайн-запису</span>
          </label>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              Скасувати
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
            >
              Зберегти
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
