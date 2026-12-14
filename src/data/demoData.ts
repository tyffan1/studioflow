import { Appointment, Service, Specialist, StudioInfo, StudioState } from '../types';

export const STUDIO_INFO: StudioInfo = {
  name: 'StudioFlow',
  tagline: 'Студія персонального догляду та відновлення',
  description:
    'Камерний простір у центрі міста, де стрижка, барберинг та відновлювальний масаж обʼєднані єдиною системою спокійного сервісу без черг і дзвінків.',
  address: 'вул. Ярославів Вал, 24, оф. 2',
  phone: '+380 (44) 340-29-10',
  workingHours: 'Щодня, 10:00 – 21:00',
  city: 'Київ',
};

export const DEMO_SERVICES: Service[] = [
  {
    id: 'srv-haircut',
    name: 'Архітектурна стрижка та укладання',
    category: 'Стилістика волосся',
    description:
      'Індивідуальний підбір форми за геометрією обличчя, миття голови, точний зріз і природне укладання на щодень.',
    price: 1500,
    durationMinutes: 60,
  },
  {
    id: 'srv-beard',
    name: 'Моделювання бороди та догляд',
    category: 'Барберинг',
    description:
      'Корекція контурів бритвою, розпарювання гарячим рушником, тонізуюча маска та доглядові олії.',
    price: 950,
    durationMinutes: 45,
  },
  {
    id: 'srv-complex',
    name: 'Комплекс: стрижка + борода',
    category: 'Барберинг',
    description:
      'Повний цикл чоловічого догляду за один візит: побудова силуету стрижки та детальне опрацювання бороди.',
    price: 2200,
    durationMinutes: 90,
  },
  {
    id: 'srv-deep-massage',
    name: 'Глибокотканний масаж спини та шиї',
    category: 'Відновлення',
    description:
      'Цілеспрямоване опрацювання мʼязових затисків комірцевої зони та попереку після навантажень і офісної роботи.',
    price: 1850,
    durationMinutes: 60,
  },
  {
    id: 'srv-relax-spa',
    name: 'Розслаблюючий ароматерапевтичний догляд',
    category: 'Відновлення',
    description:
      'Мʼяка мануальна техніка всього тіла з теплими натуральними оліями для глибокого зниження стресу.',
    price: 2500,
    durationMinutes: 90,
  },
  {
    id: 'srv-scalp-ritual',
    name: 'Детокс-догляд за шкірою голови',
    category: 'Стилістика волосся',
    description:
      'Пілінг, лімфодренажний масаж голови та відновлювальна сироватка для щільності й блиску волосся.',
    price: 1150,
    durationMinutes: 30,
  },
];

const BASE_URL =
  (typeof import.meta !== 'undefined' &&
    (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL) ||
  '/';

export const DEMO_SPECIALISTS: Specialist[] = [
  {
    id: 'spec-anna',
    name: 'Анна Соколова',
    role: 'Арт-директорка і стилістка',
    experienceYears: 9,
    bio: 'Спеціалізується на точних формах, мʼяких переходах і догляді за текстурою волосся без складного щоденного укладання.',
    avatarUrl: `${BASE_URL}src/assets/images/specialist_anna_1797237598905.jpg`,
    serviceIds: ['srv-haircut', 'srv-scalp-ritual'],
    available: true,
    workStart: '10:00',
    workEnd: '20:00',
  },
  {
    id: 'spec-dmitry',
    name: 'Дмитро Волков',
    role: 'Старший барбер',
    experienceYears: 7,
    bio: 'Працює з класичними та сучасними чоловічими силуетами, володіє технікою небезпечного гоління й скульптурного оформлення бороди.',
    avatarUrl: `${BASE_URL}src/assets/images/specialist_dmitry_1797237597899.jpg`,
    serviceIds: ['srv-haircut', 'srv-beard', 'srv-complex'],
    available: true,
    workStart: '10:00',
    workEnd: '21:00',
  },
  {
    id: 'spec-elena',
    name: 'Олена Морозова',
    role: 'Спеціалістка спа-терапії',
    experienceYears: 6,
    bio: 'Практикує холістичні та лімфодренажні методики, поєднуючи мʼяку мануальну роботу з ароматерапією.',
    avatarUrl: `${BASE_URL}src/assets/images/specialist_elena_1797237598033.jpg`,
    serviceIds: ['srv-relax-spa', 'srv-deep-massage', 'srv-scalp-ritual'],
    available: true,
    workStart: '10:00',
    workEnd: '20:00',
  },
  {
    id: 'spec-maxim',
    name: 'Максим Орлов',
    role: 'Реабілітолог і масажист',
    experienceYears: 8,
    bio: 'Фокусується на міофасціальному релізі, відновленні рухливості плечового поясу та знятті хронічної напруги.',
    avatarUrl: `${BASE_URL}src/assets/images/specialist_maxim_1797237600097.jpg`,
    serviceIds: ['srv-deep-massage', 'srv-relax-spa'],
    available: true,
    workStart: '11:00',
    workEnd: '21:00',
  },
];

export function formatLocalDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysISO(baseDate: Date, offsetDays: number): string {
  const copy = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  copy.setDate(copy.getDate() + offsetDays);
  return formatLocalDateISO(copy);
}

export function createDemoAppointments(baseDate: Date = new Date()): Appointment[] {
  const yesterday = addDaysISO(baseDate, -1);
  const twoDaysAgo = addDaysISO(baseDate, -2);
  const today = addDaysISO(baseDate, 0);
  const tomorrow = addDaysISO(baseDate, 1);
  const dayAfter = addDaysISO(baseDate, 2);
  const hoursAgo = (h: number) => new Date(baseDate.getTime() - h * 3600_000).toISOString();

  return [
    {
      id: 'apt-101',
      bookingCode: 'SF-1041',
      serviceId: 'srv-haircut',
      specialistId: 'spec-anna',
      date: today,
      time: '11:00',
      durationMinutes: 60,
      price: 1500,
      clientName: 'Марія Кравцова',
      clientPhone: '+380 (67) 442-18-90',
      notes: 'Надає перевагу природному обʼєму біля коренів',
      status: 'Confirmed',
      createdAt: hoursAgo(22),
    },
    {
      id: 'apt-102',
      bookingCode: 'SF-1042',
      serviceId: 'srv-complex',
      specialistId: 'spec-dmitry',
      date: today,
      time: '13:00',
      durationMinutes: 90,
      price: 2200,
      clientName: 'Артем Нестеров',
      clientPhone: '+380 (50) 715-03-44',
      notes: 'Перший візит, рекомендація колеги',
      status: 'New',
      createdAt: hoursAgo(16),
    },
    {
      id: 'apt-103',
      bookingCode: 'SF-1043',
      serviceId: 'srv-deep-massage',
      specialistId: 'spec-maxim',
      date: today,
      time: '15:00',
      durationMinutes: 60,
      price: 1850,
      clientName: 'Ольга Білова',
      clientPhone: '+380 (63) 519-77-12',
      notes: 'Акцент на шийно-комірцеву зону',
      status: 'Confirmed',
      createdAt: hoursAgo(6),
    },
    {
      id: 'apt-104',
      bookingCode: 'SF-1044',
      serviceId: 'srv-relax-spa',
      specialistId: 'spec-elena',
      date: today,
      time: '17:00',
      durationMinutes: 90,
      price: 2500,
      clientName: 'Ксенія Громова',
      clientPhone: '+380 (97) 301-42-68',
      status: 'New',
      createdAt: hoursAgo(4),
    },
    {
      id: 'apt-105',
      bookingCode: 'SF-1045',
      serviceId: 'srv-beard',
      specialistId: 'spec-dmitry',
      date: tomorrow,
      time: '12:00',
      durationMinutes: 45,
      price: 950,
      clientName: 'Ігор Сафонов',
      clientPhone: '+380 (95) 882-19-04',
      status: 'Confirmed',
      createdAt: hoursAgo(3),
    },
    {
      id: 'apt-106',
      bookingCode: 'SF-1046',
      serviceId: 'srv-scalp-ritual',
      specialistId: 'spec-anna',
      date: dayAfter,
      time: '14:30',
      durationMinutes: 30,
      price: 1150,
      clientName: 'Дарія Романова',
      clientPhone: '+380 (66) 204-55-31',
      status: 'New',
      createdAt: hoursAgo(1),
    },
    {
      id: 'apt-107',
      bookingCode: 'SF-1038',
      serviceId: 'srv-haircut',
      specialistId: 'spec-anna',
      date: yesterday,
      time: '12:00',
      durationMinutes: 60,
      price: 1500,
      clientName: 'Вікторія Полякова',
      clientPhone: '+380 (68) 614-88-20',
      status: 'Completed',
      createdAt: hoursAgo(36),
    },
    {
      id: 'apt-108',
      bookingCode: 'SF-1039',
      serviceId: 'srv-deep-massage',
      specialistId: 'spec-maxim',
      date: yesterday,
      time: '16:00',
      durationMinutes: 60,
      price: 1850,
      clientName: 'Павло Тихонов',
      clientPhone: '+380 (93) 990-14-75',
      status: 'Completed',
      createdAt: hoursAgo(30),
    },
    {
      id: 'apt-109',
      bookingCode: 'SF-1035',
      serviceId: 'srv-complex',
      specialistId: 'spec-dmitry',
      date: twoDaysAgo,
      time: '14:00',
      durationMinutes: 90,
      price: 2200,
      clientName: 'Сергій Захаров',
      clientPhone: '+380 (98) 140-63-29',
      status: 'Completed',
      createdAt: hoursAgo(52),
    },
    {
      id: 'apt-110',
      bookingCode: 'SF-1040',
      serviceId: 'srv-relax-spa',
      specialistId: 'spec-elena',
      date: yesterday,
      time: '18:00',
      durationMinutes: 90,
      price: 2500,
      clientName: 'Аліна Мельникова',
      clientPhone: '+380 (73) 332-08-51',
      notes: 'Перенесено клієнтом',
      status: 'Cancelled',
      createdAt: hoursAgo(28),
    },
  ];
}

export function createDemoState(baseDate: Date = new Date()): StudioState {
  return {
    version: 2,
    services: DEMO_SERVICES.map((s) => ({ ...s })),
    specialists: DEMO_SPECIALISTS.map((sp) => ({ ...sp, serviceIds: [...sp.serviceIds] })),
    appointments: createDemoAppointments(baseDate),
  };
}
