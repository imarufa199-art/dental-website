import { useEffect, useState } from 'react';
import { BookingModal } from './components/BookingModal';
import { BookingSection } from './components/BookingSection';
import { DoctorsSection } from './components/DoctorsSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PricingSection } from './components/PricingSection';
import { ReviewsSection } from './components/ReviewsSection';
import { ServicesSection } from './components/ServicesSection';
import { INITIAL_REVIEWS } from './data/clinicData';
import { Appointment, BookingSelection, Review } from './types/clinic';
import {
  loadAppointments,
  loadUserReviews,
  saveAppointments,
  saveUserReviews,
} from './utils/storage';

export default function App() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [preselect, setPreselect] = useState<BookingSelection | undefined>(
    undefined
  );

  useEffect(() => {
    setAppointments(loadAppointments());
    const storedUserReviews = loadUserReviews();
    if (storedUserReviews.length > 0) {
      setReviews([...storedUserReviews, ...INITIAL_REVIEWS]);
    }
  }, []);

  const handleOpenBooking = (selection?: BookingSelection) => {
    setPreselect(selection ? { ...selection } : undefined);
    setBookingModalOpen(true);
  };

  const handleConfirmBooking = (appointment: Appointment) => {
    setAppointments((prev) => {
      const next = [appointment, ...prev];
      saveAppointments(next);
      return next;
    });
  };

  const handleCancelAppointment = (id: string) => {
    setAppointments((prev) => {
      const next = prev.filter((a) => a.id !== id);
      saveAppointments(next);
      return next;
    });
  };

  const handleAddReview = (newReview: Review) => {
    setReviews((prev) => {
      const next = [newReview, ...prev];
      const userOnly = next.filter((r) => r.isUserSubmitted);
      saveUserReviews(userOnly);
      return next;
    });
  };

  const activeAppointmentCount = appointments.filter(
    (a) => a.status === 'confirmed'
  ).length;

  return (
    <div className="min-h-screen bg-white text-[#0C2229]">
      <Navbar onOpenBooking={() => handleOpenBooking()} />

      <main>
        <HeroSection
          onOpenBooking={() => handleOpenBooking()}
          appointmentCount={activeAppointmentCount}
        />

        <ServicesSection
          onSelectServiceToBook={(serviceId, doctorId) =>
            handleOpenBooking({ serviceId, doctorId })
          }
        />

        <DoctorsSection
          onBookDoctor={(doctorId) => handleOpenBooking({ doctorId })}
        />

        <PricingSection
          onSelectPackage={(packageLabel, serviceId) =>
            handleOpenBooking({ packageLabel, serviceId })
          }
        />

        <ReviewsSection reviews={reviews} onAddReview={handleAddReview} />

        <BookingSection
          preselect={preselect}
          appointments={appointments}
          onConfirmBooking={handleConfirmBooking}
          onCancelAppointment={handleCancelAppointment}
        />
      </main>

      <Footer onOpenBooking={() => handleOpenBooking()} />

      <BookingModal
        open={bookingModalOpen}
        preselect={preselect}
        onClose={() => setBookingModalOpen(false)}
        onConfirmBooking={handleConfirmBooking}
      />
    </div>
  );
}
