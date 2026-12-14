import React, { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Service, Specialist } from '../types';
import { Modal } from '../components/Modal';
import { formatDuration, formatPriceRub } from '../utils/formatters';
import { validateServiceForm } from '../utils/validation';

interface ServicesPageProps {
  services: Service[];
  specialists: Specialist[];
  onSaveService: (service: Omit<Service, 'id'> & { id?: string }) => void;
  onDeleteService: (serviceId: string) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({
  services,
  specialists,
  onSaveService,
  onDeleteService,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('1500');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [deletingService, setDeletingService] = useState<Service | null>(null);

  const openAdd = () => {
    setEditingId(undefined);
    setName('');
    setCategory('Стилістика волосся');
    setDescription('');
    setPrice('1500');
    setDurationMinutes('60');
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (service: Service) => {
    setEditingId(service.id);
    setName(service.name);
    setCategory(service.category);
    setDescription(service.description);
    setPrice(String(service.price));
    setDurationMinutes(String(service.durationMinutes));
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateServiceForm({
      name,
      category,
      description,
      price,
      durationMinutes,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    onSaveService({
      id: editingId,
      name: name.trim(),
      category: category.trim(),
      description: description.trim() || 'Професійна послуга студії.',
      price: Math.round(Number(price)),
      durationMinutes: Math.round(Number(durationMinutes)),
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Каталог послуг</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Зміни ціни та тривалості одразу застосовуються у формі онлайн-запису
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Додати послугу</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {services.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-slate-600">Послуги ще не додані.</p>
            <button
              type="button"
              onClick={openAdd}
              className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg cursor-pointer"
            >
              Додати першу послугу
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4 font-medium">Послуга</th>
                  <th className="py-3 px-4 font-medium">Категорія</th>
                  <th className="py-3 px-4 font-medium">Тривалість</th>
                  <th className="py-3 px-4 font-medium text-right">Вартість</th>
                  <th className="py-3 px-4 font-medium text-right">Майстрів</th>
                  <th className="py-3 px-4 font-medium text-right">Дії</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {services.map((service) => {
                  const assignedCount = specialists.filter((sp) =>
                    sp.serviceIds.includes(service.id),
                  ).length;

                  return (
                    <tr key={service.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 max-w-md">
                        <div className="font-medium text-slate-900">{service.name}</div>
                        <div className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                          {service.description}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                        {service.category}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        {formatDuration(service.durationMinutes)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatPriceRub(service.price)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {assignedCount}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(service)}
                            aria-label={`Редагувати послугу "${service.name}"`}
                            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingService(service)}
                            aria-label={`Видалити послугу "${service.name}"`}
                            className="p-2 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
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

      {/* Add / Edit Service Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Редагування послуги' : 'Нова послуга'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="srv-modal-name"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Назва послуги
            </label>
            <input
              id="srv-modal-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Наприклад, Стрижка та укладання"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label
              htmlFor="srv-modal-category"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Категорія
            </label>
            <input
              id="srv-modal-category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Наприклад, Барберинг"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
            />
            {errors.category && (
              <p className="mt-1 text-xs text-red-600">{errors.category}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="srv-modal-price"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Вартість (₴)
              </label>
              <input
                id="srv-modal-price"
                type="number"
                min={100}
                step={50}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
              />
              {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price}</p>}
            </div>

            <div>
              <label
                htmlFor="srv-modal-duration"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Тривалість (хв)
              </label>
              <input
                id="srv-modal-duration"
                type="number"
                min={15}
                max={480}
                step={15}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
              />
              {errors.durationMinutes && (
                <p className="mt-1 text-xs text-red-600">{errors.durationMinutes}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="srv-modal-desc"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Опис
            </label>
            <textarea
              id="srv-modal-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Короткий опис процедури для клієнтів"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg text-slate-900 focus:outline-2 focus:outline-[#1E3A8A]"
            />
          </div>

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

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deletingService)}
        onClose={() => setDeletingService(null)}
        title="Видалити послугу?"
        description="Послугу буде видалено з каталогу та відвʼязано від усіх спеціалістів."
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-slate-700">
          Ви впевнені, що хочете видалити «{deletingService?.name}»?
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setDeletingService(null)}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            Скасувати
          </button>
          <button
            type="button"
            onClick={() => {
              if (deletingService) {
                onDeleteService(deletingService.id);
              }
              setDeletingService(null);
            }}
            className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
          >
            Видалити
          </button>
        </div>
      </Modal>
    </div>
  );
};
