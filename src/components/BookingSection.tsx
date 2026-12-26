import React, { useState } from 'react';
import { Calendar, Clock, Download, MapPin, Phone, Trash2 } from 'lucide-react';
import { Appointment, BookingSelection } from '../types/clinic';
import { downloadCalendarInvite, formatDateReadable } from '../utils/storage';
import { BookingWizard } from './BookingWizard';

interface BookingSectionProps {
  preselect?: BookingSelection;
  appointments: Appointment[];
  onConfirmBooking: (appointment: Appointment) => void;
  onCancelAppointment: (id: string) => void;
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  preselect,
  appointments,
  onConfirmBooking,
  onCancelAppointment,
}) => {
  const [activeTab, setActiveTab] = useState<'new' | 'saved'>('new');
  const activeVisits = appointments.filter((a) => a.status === 'confirmed');

  return (
    <section
      id="book"
      className="border-t border-[#DCEBEF] bg-gradient-to-b from-white via-[#F4FAFC]/65 to-white py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Clinic Information Column */}
          <div className="lg:col-span-4">
            <p className="text-sm font-medium text-[#0E7490]">
              Interactive Online Booking
            </p>
            <h2
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0C2229] lg:text-[36px]"
              style={{ textWrap: 'balance' }}
            >
              Reserve your visit in under a minute.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#3D5A64]">
              Pick a treatment, preferred specialist, and real-time opening. No
              deposit required, with complimentary rescheduling up to 24 hours
              beforehand.
            </p>

            {/* Info list */}
            <div className="mt-8 space-y-5 border-t border-[#DCEBEF] pt-7 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0891B2]" />
                <div>
                  <p className="font-medium text-[#0C2229]">Harborview Clinic</p>
                  <p className="mt-0.5 text-[#5B7680]">
                    480 Harborview Blvd, Suite 210
                    <br />
                    Validated coastal garage parking
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0891B2]" />
                <div>
                  <p className="font-medium text-[#0C2229]">Clinic Hours</p>
                  <p className="mt-0.5 text-[#5B7680]">
                    Mon–Fri: 8:00 AM – 6:30 PM
                    <br />
                    Saturday: 9:00 AM – 3:00 PM
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#0891B2]" />
                <div>
                  <p className="font-medium text-[#0C2229]">
                    Direct Care &amp; Urgent Line
                  </p>
                  <p className="mt-0.5 text-[#5B7680] tabular-nums">
                    (415) 555-0180
                    <br />
                    hello@marisdental.example
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Interactive Booking Studio */}
          <div className="lg:col-span-8">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div
                role="tablist"
                aria-label="Booking panel switcher"
                className="inline-flex rounded-lg border border-[#DCEBEF] bg-[#F4FAFC] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'new'}
                  onClick={() => setActiveTab('new')}
                  className={`rounded-md px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    activeTab === 'new'
                      ? 'bg-white text-[#0C2229] shadow-sm'
                      : 'text-[#5B7680] hover:text-[#0C2229]'
                  }`}
                >
                  Book Appointment
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'saved'}
                  onClick={() => setActiveTab('saved')}
                  className={`rounded-md px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    activeTab === 'saved'
                      ? 'bg-white text-[#0C2229] shadow-sm'
                      : 'text-[#5B7680] hover:text-[#0C2229]'
                  }`}
                >
                  My Visits ({activeVisits.length})
                </button>
              </div>
            </div>

            {activeTab === 'new' ? (
              <BookingWizard
                preselect={preselect}
                onConfirmBooking={onConfirmBooking}
              />
            ) : (
              <div className="rounded-2xl border border-[#DCEBEF] bg-white p-6 lg:p-8">
                <h3 className="font-display text-lg font-semibold text-[#0C2229]">
                  Saved appointments
                </h3>
                <p className="mt-1 text-xs text-[#5B7680]">
                  Stored locally in your browser so you can reference, export, or
                  cancel upcoming visits.
                </p>

                {activeVisits.length === 0 ? (
                  <div className="mt-6 rounded-xl border border-dashed border-[#C3DCE3] bg-[#F4FAFC]/60 p-8 text-center">
                    <Calendar className="mx-auto h-7 w-7 text-[#0891B2]/60" />
                    <p className="mt-3 text-sm font-medium text-[#0C2229]">
                      No appointments booked yet
                    </p>
                    <p className="mt-1 text-xs text-[#5B7680]">
                      Choose a treatment and time slot to schedule your visit.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('new')}
                      className="mt-4 rounded-lg bg-[#0E7490] px-4 py-2 text-xs font-medium text-white hover:bg-[#155E75]"
                    >
                      Start Booking
                    </button>
                  </div>
                ) : (
                  <ul className="mt-6 space-y-4">
                    {activeVisits.map((visit) => (
                      <li
                        key={visit.id}
                        className="flex flex-col gap-4 rounded-xl border border-[#DCEBEF] bg-[#F4FAFC]/50 p-5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="text-xs font-medium text-[#0E7490]">
                            Confirmed · Ref {visit.reference}
                          </p>
                          <p className="mt-1 font-display text-base font-semibold text-[#0C2229]">
                            {visit.serviceName}
                          </p>
                          <p className="mt-0.5 text-sm text-[#3D5A64]">
                            {visit.doctorName} ·{' '}
                            <span className="tabular-nums">
                              {formatDateReadable(visit.dateISO)} at {visit.timeSlot}
                            </span>
                          </p>
                          <p className="mt-1 text-xs text-[#5B7680]">
                            Patient: {visit.patientName} ({visit.email})
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => downloadCalendarInvite(visit)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C3DCE3] bg-white px-3 py-2 text-xs font-medium text-[#0C2229] hover:border-[#0891B2]"
                          >
                            <Download className="h-3.5 w-3.5" />
                            .ics
                          </button>
                          <button
                            type="button"
                            onClick={() => onCancelAppointment(visit.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCEBEF] bg-white px-3 py-2 text-xs font-medium text-[#5B7680] hover:border-[#B91C1C]/40 hover:text-[#B91C1C]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
