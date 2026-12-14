export function formatPriceRub(amount: number): string {
  return `${amount.toLocaleString('uk-UA')} ₴`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} хв`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) {
    return `${hours} год`;
  }
  return `${hours} год ${mins} хв`;
}

const MONTHS_GENITIVE = [
  'січня',
  'лютого',
  'березня',
  'квітня',
  'травня',
  'червня',
  'липня',
  'серпня',
  'вересня',
  'жовтня',
  'листопада',
  'грудня',
];

const WEEKDAYS_SHORT = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

export function formatDateRu(dateISO: string, referenceDate: Date = new Date()): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  if (!y || !m || !d) return dateISO;
  const dt = new Date(y, m - 1, d);
  const weekday = WEEKDAYS_SHORT[dt.getDay()];
  const monthName = MONTHS_GENITIVE[m - 1];

  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );
  const diffDays = Math.round((dt.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return `Сьогодні, ${d} ${monthName}`;
  if (diffDays === 1) return `Завтра, ${d} ${monthName}`;
  return `${weekday}, ${d} ${monthName}`;
}

export function formatShortDateButton(dateISO: string, referenceDate: Date = new Date()): {
  top: string;
  day: string;
  month: string;
} {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );
  const diffDays = Math.round((dt.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const weekday = diffDays === 0 ? 'Сьогодні' : diffDays === 1 ? 'Завтра' : WEEKDAYS_SHORT[dt.getDay()];
  const monthShort = MONTHS_GENITIVE[m - 1].slice(0, 3);
  return {
    top: weekday,
    day: String(d),
    month: monthShort,
  };
}

export function formatExperienceYears(years: number): string {
  const mod10 = years % 10;
  const mod100 = years % 100;
  if (mod10 === 1 && mod100 !== 11) return `${years} рік досвіду`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${years} роки досвіду`;
  return `${years} років досвіду`;
}
