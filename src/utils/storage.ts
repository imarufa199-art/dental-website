import { Appointment, Review } from '../types/clinic';

const APPOINTMENTS_KEY = 'maris_dental_appointments_v1';
const REVIEWS_KEY = 'maris_dental_reviews_v1';

export function loadAppointments(): Appointment[] {
  try {
    const raw = window.localStorage.getItem(APPOINTMENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAppointments(items: Appointment[]): void {
  try {
    window.localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function loadUserReviews(): Review[] {
  try {
    const raw = window.localStorage.getItem(REVIEWS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUserReviews(items: Review[]): void {
  try {
    window.localStorage.setItem(REVIEWS_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function generateBookingReference(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `MD-${suffix}-${Math.floor(100 + Math.random() * 899)}`;
}

export function formatDateReadable(dateISO: string): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  if (!y || !m || !d) return dateISO;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Deterministic pseudo-availability so slots feel authentic and consistent per date/doctor */
export function isSlotUnavailable(dateISO: string, doctorId: string, slot: string): boolean {
  const seed = `${dateISO}-${doctorId}-${slot}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % 5 === 0;
}

export function downloadCalendarInvite(appt: Appointment): void {
  const [year, month, day] = appt.dateISO.split('-').map(Number);
  const [timeStr, period] = appt.timeSlot.split(' ');
  let [hours, minutes] = timeStr.split(':').map(Number);
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  const pad = (n: number) => String(n).padStart(2, '0');
  const start = `${year}${pad(month)}${pad(day)}T${pad(hours)}${pad(minutes)}00`;
  const endHour = hours + 1;
  const end = `${year}${pad(month)}${pad(day)}T${pad(endHour)}${pad(minutes)}00`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Maris Dental//Online Booking//EN',
    'BEGIN:VEVENT',
    `UID:${appt.reference}@marisdental.example`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:Maris Dental — ${appt.serviceName}`,
    `DESCRIPTION:Appointment with ${appt.doctorName}. Reference: ${appt.reference}. Please arrive 10 minutes early.`,
    'LOCATION:480 Harborview Blvd, Suite 210',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `maris-dental-${appt.reference.toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
