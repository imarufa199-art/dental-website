export type ServiceCategory = 'all' | 'preventive' | 'cosmetic' | 'restorative' | 'orthodontics';

export interface DentalService {
  id: string;
  number: string;
  category: Exclude<ServiceCategory, 'all'>;
  title: string;
  duration: string;
  priceFrom: number;
  summary: string;
  description: string;
  includes: string[];
  steps: { title: string; detail: string }[];
  aftercare: string;
  leadDoctorId: string;
  featured?: boolean;
}

export interface Doctor {
  id: string;
  name: string;
  shortName: string;
  role: string;
  credentials: string;
  experienceYears: number;
  languages: string;
  image: string;
  specialties: string[];
  bio: string;
  education: string[];
  nextAvailable: string;
  consultationFee: number;
}

export interface CarePackage {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  billingNote: string;
  recommended?: boolean;
  duration: string;
  summary: string;
  includes: string[];
  idealFor: string;
}

export interface FeeScheduleItem {
  id: string;
  category: string;
  procedure: string;
  duration: string;
  basePrice: number;
  insuranceNote: string;
  serviceId?: string;
}

export type CoverageMode = 'self-pay' | 'insurance' | 'member';

export interface Review {
  id: string;
  patientName: string;
  treatment: string;
  category: Exclude<ServiceCategory, 'all'> | 'family';
  doctorName: string;
  rating: number;
  date: string;
  headline: string;
  outcome: string;
  isUserSubmitted?: boolean;
}

export interface Appointment {
  id: string;
  reference: string;
  serviceId: string;
  serviceName: string;
  priceEstimate: number;
  duration: string;
  doctorId: string;
  doctorName: string;
  dateISO: string; // YYYY-MM-DD
  timeSlot: string;
  patientName: string;
  email: string;
  phone: string;
  visitType: 'new' | 'returning';
  insuranceProvider: string;
  notes: string;
  createdAt: string;
  status: 'confirmed' | 'cancelled';
}

export interface BookingSelection {
  serviceId?: string;
  doctorId?: string;
  packageLabel?: string;
}
