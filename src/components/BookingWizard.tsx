import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
} from 'lucide-react';
import {
  AFTERNOON_SLOTS,
  DOCTORS,
  MORNING_SLOTS,
  SERVICES,
} from '../data/clinicData';
import { Appointment, BookingSelection } from '../types/clinic';
import {
  downloadCalendarInvite,
  formatCurrency,
  formatDateReadable,
  generateBookingReference,
  isSlotUnavailable,
} from '../utils/storage';

interface BookingWizardProps {
  preselect?: BookingSelection;
  onConfirmBooking: (appointment: Appointment) => void;
  compact?: boolean;
  onDoneClose?: () => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toISODate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function getNextOpenDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1); // Skip Sunday
  return toISODate(d);
}

export const BookingWizard: React.FC<BookingWizardProps> = ({
  preselect,
  onConfirmBooking,
  compact = false,
  onDoneClose,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  const [serviceId, setServiceId] = useState<string>(
    preselect?.serviceId || SERVICES[0].id
  );
  const [customPackageNote, setCustomPackageNote] = useState<string>(
    preselect?.packageLabel || ''
  );
  const [doctorId, setDoctorId] = useState<string>(
    preselect?.doctorId || DOCTORS[0].id
  );

  // Real calendar month cursor
  const initialDate = useMemo(() => {
    const iso = getNextOpenDate();
    const [y, m] = iso.split('-').map(Number);
    return { iso, year: y, month: m - 1 };
  }, []);

  const [viewYear, setViewYear] = useState(initialDate.year);
  const [viewMonth, setViewMonth] = useState(initialDate.month);
  const [dateISO, setDateISO] = useState(initialDate.iso);
  const [timeSlot, setTimeSlot] = useState('');

  // Patient form fields
  const [patientName, setPatientName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [visitType, setVisitType] = useState<'new' | 'returning'>('new');
  const [insuranceProvider, setInsuranceProvider] = useState('');
  const [notes, setNotes] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [confirmedAppt, setConfirmedAppt] = useState<Appointment | null>(null);

  // Sync external preselect when user clicks a specific service/doctor/package CTA
  useEffect(() => {
    if (preselect?.serviceId) {
      setServiceId(preselect.serviceId);
    }
    if (preselect?.doctorId) {
      setDoctorId(preselect.doctorId);
    }
    if (preselect?.packageLabel) {
      setCustomPackageNote(preselect.packageLabel);
    } else if (preselect?.serviceId) {
      setCustomPackageNote('');
    }
    if (preselect?.serviceId || preselect?.doctorId || preselect?.packageLabel) {
      setStep(preselect.doctorId && !preselect.serviceId ? 1 : 2);
      setConfirmedAppt(null);
    }
  }, [preselect]);

  const selectedService =
    SERVICES.find((s) => s.id === serviceId) || SERVICES[0];
  const selectedDoctor = DOCTORS.find((d) => d.id === doctorId) || DOCTORS[0];

  const todayISO = toISODate(new Date());

  // Build calendar grid for current month
  const calendarDays = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startOffset = first.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: ({ date: Date; iso: string; disabled: boolean } | null)[] = [];

    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(viewYear, viewMonth, day);
      const iso = toISODate(date);
      const disabled = iso < todayISO || date.getDay() === 0; // Past or Sunday
      cells.push({ date, iso, disabled });
    }
    return cells;
  }, [viewYear, viewMonth, todayISO]);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const handleMonthStep = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    const min = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    if (next < min) return;
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const validateAndConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (!patientName.trim() || patientName.trim().length < 2) {
      errs.patientName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7) {
      errs.phone = 'Please enter a valid phone number.';
    }

    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const appointment: Appointment = {
      id: `appt-${Date.now()}`,
      reference: generateBookingReference(),
      serviceId: selectedService.id,
      serviceName: customPackageNote || selectedService.title,
      priceEstimate: selectedService.priceFrom,
      duration: selectedService.duration,
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      dateISO,
      timeSlot,
      patientName: patientName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      visitType,
      insuranceProvider: insuranceProvider.trim(),
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
      status: 'confirmed',
    };

    onConfirmBooking(appointment);
    setConfirmedAppt(appointment);
    setStep(5);
  };

  const resetBooking = () => {
    setConfirmedAppt(null);
    setTimeSlot('');
    setNotes('');
    setFormErrors({});
    setStep(1);
  };

  const stepLabels = ['Treatment', 'Specialist', 'Date & Time', 'Details'];

  return (
    <div className={compact ? '' : 'rounded-2xl border border-[#DCEBEF] bg-white p-6 lg:p-8'}>
      {/* Stepper Header */}
      {step < 5 && (
        <div className="mb-7 border-b border-[#DCEBEF] pb-5">
          <div className="flex items-center justify-between gap-2 overflow-x-auto">
            {stepLabels.map((label, idx) => {
              const num = (idx + 1) as 1 | 2 | 3 | 4;
              const isCurrent = step === num;
              const isDone = step > num;
              return (
                <button
                  key={label}
                  type="button"
                  disabled={num > step}
                  onClick={() => num < step && setStep(num)}
                  className={`flex items-center gap-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isCurrent
                      ? 'text-[#0E7490]'
                      : isDone
                      ? 'text-[#0C2229] hover:text-[#0E7490]'
                      : 'text-[#5B7680]/60 cursor-not-allowed'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums ${
                      isCurrent
                        ? 'bg-[#0E7490] text-white'
                        : isDone
                        ? 'bg-[#ECFEFF] text-[#0E7490]'
                        : 'bg-[#F4FAFC] text-[#5B7680]'
                    }`}
                  >
                    {isDone ? <Check className="h-3.5 w-3.5" /> : num}
                  </span>
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 1: Treatment */}
      {step === 1 && (
        <div>
          <h3 className="font-display text-lg font-semibold text-[#0C2229]">
            Select your treatment or consultation
          </h3>
          {customPackageNote && (
            <p className="mt-1 text-xs font-medium text-[#0E7490]">
              Pre-selected package: {customPackageNote}
            </p>
          )}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {SERVICES.map((s) => {
              const active = serviceId === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setServiceId(s.id);
                    setCustomPackageNote('');
                  }}
                  className={`flex flex-col rounded-xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-[#0891B2] bg-[#ECFEFF]/55'
                      : 'border-[#DCEBEF] bg-white hover:border-[#0891B2]/50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2 text-xs text-[#5B7680]">
                    <span>{s.duration}</span>
                    <span className="font-medium text-[#0C2229] tabular-nums">
                      From {formatCurrency(s.priceFrom)}
                    </span>
                  </div>
                  <p className="mt-1.5 font-display text-sm font-semibold text-[#0C2229]">
                    {s.title}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0E7490] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#155E75]"
            >
              Choose Specialist
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Doctor */}
      {step === 2 && (
        <div>
          <h3 className="font-display text-lg font-semibold text-[#0C2229]">
            Choose your preferred specialist
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {DOCTORS.map((doc) => {
              const active = doctorId === doc.id;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => {
                    setDoctorId(doc.id);
                    setTimeSlot('');
                  }}
                  className={`flex items-center gap-3.5 rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-[#0891B2] bg-[#ECFEFF]/55'
                      : 'border-[#DCEBEF] bg-white hover:border-[#0891B2]/50'
                  }`}
                >
                  <img
                    src={doc.image}
                    alt={doc.name}
                    referrerPolicy="no-referrer"
                    className="h-14 w-14 shrink-0 rounded-lg object-cover object-top"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-semibold text-[#0C2229]">
                      {doc.name}
                    </p>
                    <p className="truncate text-xs text-[#5B7680]">{doc.role}</p>
                    <p className="mt-1 text-xs font-medium text-[#0E7490]">
                      Next: {doc.nextAvailable}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCEBEF] px-4 py-2.5 text-sm font-medium text-[#3D5A64] hover:bg-[#F4FAFC]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0E7490] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#155E75]"
            >
              Select Date &amp; Time
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Real Calendar & Time Slots */}
      {step === 3 && (
        <div>
          <h3 className="font-display text-lg font-semibold text-[#0C2229]">
            Pick an available date and time
          </h3>
          <p className="mt-1 text-xs text-[#5B7680]">
            Showing real-time openings for{' '}
            <span className="font-medium text-[#0C2229]">
              {selectedDoctor.name}
            </span>{' '}
            · Closed Sundays
          </p>

          <div className="mt-5 grid gap-6 lg:grid-cols-12">
            {/* Monthly Calendar */}
            <div className="rounded-xl border border-[#DCEBEF] bg-[#F4FAFC]/60 p-4 lg:col-span-6">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-display text-sm font-semibold text-[#0C2229]">
                  {monthLabel}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Previous month"
                    onClick={() => handleMonthStep(-1)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#DCEBEF] bg-white text-[#3D5A64] hover:bg-[#F4FAFC]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next month"
                    onClick={() => handleMonthStep(1)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#DCEBEF] bg-white text-[#3D5A64] hover:bg-[#F4FAFC]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[#5B7680]">
                {WEEKDAYS.map((w) => (
                  <div key={w} className="py-1">
                    {w}
                  </div>
                ))}
              </div>

              <div className="mt-1 grid grid-cols-7 gap-1">
                {calendarDays.map((cell, idx) => {
                  if (!cell) return <div key={`empty-${idx}`} />;
                  const selected = cell.iso === dateISO;
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      disabled={cell.disabled}
                      onClick={() => {
                        setDateISO(cell.iso);
                        setTimeSlot('');
                      }}
                      className={`h-9 rounded-lg text-xs font-medium tabular-nums transition-colors ${
                        selected
                          ? 'bg-[#0E7490] text-white'
                          : cell.disabled
                          ? 'text-[#5B7680]/35 cursor-not-allowed'
                          : 'bg-white text-[#0C2229] hover:bg-[#ECFEFF] hover:text-[#0E7490]'
                      }`}
                    >
                      {cell.date.getDate()}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Slots */}
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2 text-xs font-medium text-[#0C2229]">
                <Calendar className="h-4 w-4 text-[#0891B2]" />
                <span>{formatDateReadable(dateISO)}</span>
              </div>

              <p className="mt-4 text-xs font-medium text-[#5B7680]">Morning</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {MORNING_SLOTS.map((slot) => {
                  const unavailable = isSlotUnavailable(
                    dateISO,
                    selectedDoctor.id,
                    slot
                  );
                  const selected = timeSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={unavailable}
                      onClick={() => setTimeSlot(slot)}
                      className={`rounded-lg border px-2 py-2 text-xs font-medium tabular-nums whitespace-nowrap transition-colors ${
                        selected
                          ? 'border-[#0E7490] bg-[#0E7490] text-white'
                          : unavailable
                          ? 'border-[#DCEBEF] bg-[#F4FAFC] text-[#5B7680]/45 line-through cursor-not-allowed'
                          : 'border-[#DCEBEF] bg-white text-[#0C2229] hover:border-[#0891B2] hover:bg-[#ECFEFF]'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>

              <p className="mt-5 text-xs font-medium text-[#5B7680]">Afternoon</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {AFTERNOON_SLOTS.map((slot) => {
                  const unavailable = isSlotUnavailable(
                    dateISO,
                    selectedDoctor.id,
                    slot
                  );
                  const selected = timeSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={unavailable}
                      onClick={() => setTimeSlot(slot)}
                      className={`rounded-lg border px-2 py-2 text-xs font-medium tabular-nums whitespace-nowrap transition-colors ${
                        selected
                          ? 'border-[#0E7490] bg-[#0E7490] text-white'
                          : unavailable
                          ? 'border-[#DCEBEF] bg-[#F4FAFC] text-[#5B7680]/45 line-through cursor-not-allowed'
                          : 'border-[#DCEBEF] bg-white text-[#0C2229] hover:border-[#0891B2] hover:bg-[#ECFEFF]'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCEBEF] px-4 py-2.5 text-sm font-medium text-[#3D5A64] hover:bg-[#F4FAFC]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <button
              type="button"
              disabled={!timeSlot}
              onClick={() => setStep(4)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0E7490] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#155E75] disabled:bg-[#C3DCE3] disabled:text-[#5B7680] disabled:cursor-not-allowed"
            >
              Enter Details
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Patient Details & Validation */}
      {step === 4 && (
        <form onSubmit={validateAndConfirm} noValidate>
          <div className="rounded-xl bg-[#F4FAFC] p-4 text-xs text-[#3D5A64]">
            <span className="font-semibold text-[#0C2229]">
              {customPackageNote || selectedService.title}
            </span>{' '}
            · {selectedDoctor.name} · {formatDateReadable(dateISO)} at{' '}
            <span className="font-semibold text-[#0C2229] tabular-nums">
              {timeSlot}
            </span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-[#3D5A64]">
                Full name *
              </span>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="Hannah Rivera"
                className="mt-1 w-full rounded-lg border border-[#C3DCE3] px-3.5 py-2.5 text-sm text-[#0C2229] focus:border-[#0891B2] focus:outline-none"
              />
              {formErrors.patientName && (
                <span className="mt-1 block text-xs text-[#B91C1C]">
                  {formErrors.patientName}
                </span>
              )}
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[#3D5A64]">
                Phone number *
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(415) 555-0194"
                className="mt-1 w-full rounded-lg border border-[#C3DCE3] px-3.5 py-2.5 text-sm text-[#0C2229] focus:border-[#0891B2] focus:outline-none"
              />
              {formErrors.phone && (
                <span className="mt-1 block text-xs text-[#B91C1C]">
                  {formErrors.phone}
                </span>
              )}
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[#3D5A64]">
                Email address *
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-lg border border-[#C3DCE3] px-3.5 py-2.5 text-sm text-[#0C2229] focus:border-[#0891B2] focus:outline-none"
              />
              {formErrors.email && (
                <span className="mt-1 block text-xs text-[#B91C1C]">
                  {formErrors.email}
                </span>
              )}
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[#3D5A64]">
                Dental insurance (optional)
              </span>
              <input
                type="text"
                value={insuranceProvider}
                onChange={(e) => setInsuranceProvider(e.target.value)}
                placeholder="Delta Dental, MetLife, Cigna, etc."
                className="mt-1 w-full rounded-lg border border-[#C3DCE3] px-3.5 py-2.5 text-sm text-[#0C2229] focus:border-[#0891B2] focus:outline-none"
              />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-[#3D5A64]">Patient type:</span>
            {(['new', 'returning'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setVisitType(type)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  visitType === type
                    ? 'bg-[#0E7490] text-white'
                    : 'border border-[#DCEBEF] bg-white text-[#3D5A64]'
                }`}
              >
                {type === 'new' ? 'New Patient' : 'Returning Patient'}
              </button>
            ))}
          </div>

          <label className="mt-4 block">
            <span className="text-xs font-medium text-[#3D5A64]">
              Comfort preferences or notes (optional)
            </span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Sensitivity concerns, anxiety preferences, or specific questions for your dentist."
              className="mt-1 w-full rounded-lg border border-[#C3DCE3] px-3.5 py-2 text-sm text-[#0C2229] focus:border-[#0891B2] focus:outline-none"
            />
          </label>

          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCEBEF] px-4 py-2.5 text-sm font-medium text-[#3D5A64] hover:bg-[#F4FAFC]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0E7490] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#155E75]"
            >
              Confirm Appointment
              <Check className="h-4 w-4" />
            </button>
          </div>
        </form>
      )}

      {/* Step 5: Confirmation */}
      {step === 5 && confirmedAppt && (
        <div className="py-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFEFF] text-[#0E7490]">
            <Check className="h-6 w-6" />
          </div>

          <p className="mt-4 text-xs font-medium text-[#0E7490]">
            Booking confirmed · Ref {confirmedAppt.reference}
          </p>
          <h3 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#0C2229]">
            We look forward to welcoming you, {confirmedAppt.patientName.split(' ')[0]}.
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5B7680]">
            Your appointment request is saved locally in your browser. Please arrive
            10 minutes early at 480 Harborview Blvd, Suite 210.
          </p>

          <div className="mx-auto mt-6 max-w-md rounded-xl border border-[#DCEBEF] bg-[#F4FAFC] p-5 text-left text-sm">
            <dl className="space-y-2.5">
              <div className="flex justify-between gap-4">
                <dt className="text-[#5B7680]">Treatment</dt>
                <dd className="text-right font-medium text-[#0C2229]">
                  {confirmedAppt.serviceName}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#5B7680]">Specialist</dt>
                <dd className="font-medium text-[#0C2229]">
                  {confirmedAppt.doctorName}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#5B7680]">Date &amp; Time</dt>
                <dd className="font-medium text-[#0C2229] tabular-nums">
                  {formatDateReadable(confirmedAppt.dateISO)} · {confirmedAppt.timeSlot}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-[#DCEBEF] pt-2.5">
                <dt className="text-[#5B7680]">Estimated fee</dt>
                <dd className="font-medium text-[#0C2229] tabular-nums">
                  From {formatCurrency(confirmedAppt.priceEstimate)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => downloadCalendarInvite(confirmedAppt)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0E7490] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#155E75]"
            >
              <Download className="h-4 w-4" />
              Add to Calendar (.ics)
            </button>
            <button
              type="button"
              onClick={onDoneClose || resetBooking}
              className="rounded-lg border border-[#C3DCE3] bg-white px-5 py-2.5 text-sm font-medium text-[#0C2229] hover:bg-[#F4FAFC]"
            >
              {onDoneClose ? 'Close' : 'Book Another Visit'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
