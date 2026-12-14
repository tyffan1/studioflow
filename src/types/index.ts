export type AppointmentStatus = 'New' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface Service {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  durationMinutes: number;
}

export interface Specialist {
  id: string;
  name: string;
  role: string;
  experienceYears: number;
  bio: string;
  avatarUrl: string;
  serviceIds: string[];
  available: boolean;
  workStart: string; // "HH:MM"
  workEnd: string;   // "HH:MM"
}

export interface Appointment {
  id: string;
  bookingCode: string;
  serviceId: string;
  specialistId: string;
  date: string;      // "YYYY-MM-DD"
  time: string;      // "HH:MM"
  durationMinutes: number;
  price: number;
  clientName: string;
  clientPhone: string;
  notes?: string;
  status: AppointmentStatus;
  createdAt: string; // ISO string
}

export interface StudioInfo {
  name: string;
  tagline: string;
  description: string;
  address: string;
  phone: string;
  workingHours: string;
  city: string;
}

export interface StudioState {
  version: number;
  services: Service[];
  specialists: Specialist[];
  appointments: Appointment[];
}

export interface TimeSlot {
  time: string;
  available: boolean;
  reason?: string;
}

export interface DashboardStats {
  todayCount: number;
  newClientsCount: number;
  completedCount: number;
  estimatedRevenue: number;
  confirmedUpcomingRevenue: number;
  activeTotalCount: number;
}

export interface BookingInput {
  serviceId: string;
  specialistId: string;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  notes?: string;
}
