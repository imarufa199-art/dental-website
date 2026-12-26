import React from 'react';
import { X } from 'lucide-react';
import { Appointment, BookingSelection } from '../types/clinic';
import { BookingWizard } from './BookingWizard';

interface BookingModalProps {
  open: boolean;
  preselect?: BookingSelection;
  onClose: () => void;
  onConfirmBooking: (appointment: Appointment) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  open,
  preselect,
  onClose,
  onConfirmBooking,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C2229]/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-heading"
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#DCEBEF] bg-white p-6 lg:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#0E7490]">
              Maris Dental · Online Booking
            </p>
            <h2
              id="booking-modal-heading"
              className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#0C2229]"
            >
              Schedule your appointment
            </h2>
          </div>

          <button
            type="button"
            aria-label="Close booking dialog"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCEBEF] text-[#3D5A64] transition-colors hover:bg-[#F4FAFC] hover:text-[#0C2229]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <BookingWizard
          compact
          preselect={preselect}
          onConfirmBooking={onConfirmBooking}
          onDoneClose={onClose}
        />
      </div>
    </div>
  );
};
