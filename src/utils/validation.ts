export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function isValidPhone(phone: string): boolean {
  const digits = normalizePhoneDigits(phone);
  // Ukrainian full format 380XXXXXXXXX (12 digits) or local 0XXXXXXXXX (10 digits)
  if (digits.startsWith('380')) {
    return digits.length === 12;
  }
  if (digits.startsWith('0')) {
    return digits.length === 10;
  }
  return digits.length >= 10 && digits.length <= 15;
}

export function formatPhoneInput(raw: string): string {
  const digits = normalizePhoneDigits(raw);
  if (!digits) return '';
  let d = digits;
  // Convert local Ukrainian 0XXXXXXXXX -> 380XXXXXXXXX, or 9-digit operator-prefixed input like 67XXXXXXX -> 38067XXXXXXX
  if (d.startsWith('0') && d.length >= 2) {
    d = `38${d}`;
  } else if (d.startsWith('80') && d.length >= 3) {
    d = `3${d}`;
  } else if (
    !d.startsWith('3') &&
    d.length >= 2 &&
    /^(50|63|66|67|68|73|91|92|93|94|95|96|97|98|99|44)/.test(d)
  ) {
    d = `380${d}`;
  }

  if (!d.startsWith('380')) {
    return raw.trim();
  }

  const rest = d.slice(3, 12); // up to 9 digits after +380
  let formatted = '+380';
  if (rest.length > 0) formatted += ` (${rest.slice(0, 2)}`;
  if (rest.length >= 2) formatted += ')';
  if (rest.length > 2) formatted += ` ${rest.slice(2, 5)}`;
  if (rest.length > 5) formatted += `-${rest.slice(5, 7)}`;
  if (rest.length > 7) formatted += `-${rest.slice(7, 9)}`;
  return formatted;
}

export interface BookingFormValues {
  serviceId: string;
  specialistId: string;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
}

export function validateBookingForm(values: BookingFormValues): ValidationResult {
  const errors: Record<string, string> = {};

  if (!values.serviceId) {
    errors.serviceId = 'Оберіть послугу';
  }
  if (!values.specialistId) {
    errors.specialistId = 'Оберіть спеціаліста';
  }
  if (!values.date) {
    errors.date = 'Оберіть дату візиту';
  }
  if (!values.time) {
    errors.time = 'Оберіть вільний час';
  }

  const trimmedName = values.clientName.trim();
  if (trimmedName.length < 2) {
    errors.clientName = 'Введіть імʼя (мінімум 2 символи)';
  } else if (trimmedName.length > 80) {
    errors.clientName = 'Імʼя занадто довге';
  }

  if (!values.clientPhone.trim()) {
    errors.clientPhone = 'Вкажіть номер телефону';
  } else if (!isValidPhone(values.clientPhone)) {
    errors.clientPhone = 'Введіть коректний український номер (+380 XX XXX-XX-XX)';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface ServiceFormValues {
  name: string;
  category: string;
  description: string;
  price: number | string;
  durationMinutes: number | string;
}

export function validateServiceForm(values: ServiceFormValues): ValidationResult {
  const errors: Record<string, string> = {};
  if (values.name.trim().length < 2) {
    errors.name = 'Назва має містити щонайменше 2 символи';
  }
  if (values.category.trim().length < 2) {
    errors.category = 'Вкажіть категорію послуги';
  }
  const price = Number(values.price);
  if (!Number.isFinite(price) || price <= 0) {
    errors.price = 'Вкажіть коректну вартість більшу за 0';
  }
  const duration = Number(values.durationMinutes);
  if (!Number.isFinite(duration) || duration < 15 || duration > 480) {
    errors.durationMinutes = 'Тривалість має бути від 15 до 480 хвилин';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface SpecialistFormValues {
  name: string;
  role: string;
  experienceYears: number | string;
  serviceIds: string[];
  workStart: string;
  workEnd: string;
}

export function validateSpecialistForm(values: SpecialistFormValues): ValidationResult {
  const errors: Record<string, string> = {};
  if (values.name.trim().length < 2) {
    errors.name = 'Введіть імʼя спеціаліста';
  }
  if (values.role.trim().length < 2) {
    errors.role = 'Вкажіть посаду або спеціалізацію';
  }
  const exp = Number(values.experienceYears);
  if (!Number.isFinite(exp) || exp < 0 || exp > 60) {
    errors.experienceYears = 'Вкажіть стаж від 0 до 60 років';
  }
  if (!values.serviceIds.length) {
    errors.serviceIds = 'Привʼяжіть хоча б одну послугу';
  }
  if (!values.workStart || !values.workEnd || values.workStart >= values.workEnd) {
    errors.workHours = 'Час завершення має бути пізнішим за початок зміни';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
