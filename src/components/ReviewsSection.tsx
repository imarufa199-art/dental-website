import React, { useState } from 'react';
import { Star, X } from 'lucide-react';
import { DOCTORS, RATING_DISTRIBUTION } from '../data/clinicData';
import { Review } from '../types/clinic';

interface ReviewsSectionProps {
  reviews: Review[];
  onAddReview: (review: Review) => void;
}

const REVIEW_FILTERS = [
  { key: 'all', label: 'All Reviews' },
  { key: 'cosmetic', label: 'Whitening & Cosmetic' },
  { key: 'restorative', label: 'Implants & Crowns' },
  { key: 'orthodontics', label: 'Clear Aligners' },
  { key: 'family', label: 'Family & Urgent' },
];

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({
  reviews,
  onAddReview,
}) => {
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Review form state
  const [patientName, setPatientName] = useState('');
  const [treatment, setTreatment] = useState('AirFlow Cleaning & Exam');
  const [category, setCategory] = useState<Review['category']>('preventive');
  const [doctorName, setDoctorName] = useState(DOCTORS[0].name);
  const [rating, setRating] = useState(5);
  const [headline, setHeadline] = useState('');
  const [outcome, setOutcome] = useState('');
  const [error, setError] = useState('');

  const filtered =
    filter === 'all'
      ? reviews
      : filter === 'family'
      ? reviews.filter((r) => r.category === 'family' || r.category === 'preventive')
      : reviews.filter((r) => r.category === filter);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !headline.trim() || !outcome.trim()) {
      setError('Please enter your name, a brief headline, and your experience.');
      return;
    }

    const newReview: Review = {
      id: `rev-user-${Date.now()}`,
      patientName: patientName.trim(),
      treatment: treatment.trim(),
      category,
      doctorName,
      rating,
      date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      headline: headline.trim(),
      outcome: outcome.trim(),
      isUserSubmitted: true,
    };

    onAddReview(newReview);
    setPatientName('');
    setHeadline('');
    setOutcome('');
    setRating(5);
    setError('');
    setModalOpen(false);
  };

  return (
    <section
      id="reviews"
      className="border-t border-[#DCEBEF] bg-[#F4FAFC] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        {/* Rating Summary + Filter Header */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#0E7490]">
              Patient Stories &amp; Reviews
            </p>
            <h2
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0C2229] lg:text-[36px]"
              style={{ textWrap: 'balance' }}
            >
              Calm care measured in lasting patient comfort.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5B7680]">
              Every testimonial below comes from a verified treatment journey,
              paired with the clinician and outcome achieved.
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="mt-6 rounded-lg border border-[#C3DCE3] bg-white px-5 py-2.5 text-sm font-medium text-[#0C2229] transition-colors hover:border-[#0891B2] hover:bg-[#ECFEFF]"
            >
              Share Your Experience
            </button>
          </div>

          {/* Rating Breakdown Card */}
          <div className="rounded-2xl border border-[#DCEBEF] bg-white p-6 lg:col-span-7">
            <div className="grid items-center gap-6 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <p className="font-display text-5xl font-semibold tracking-tight text-[#0C2229] tabular-nums">
                  4.9
                </p>
                <div className="mt-2 flex items-center gap-1 text-[#0891B2]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-current"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-[#5B7680] tabular-nums">
                  {642 + reviews.filter((r) => r.isUserSubmitted).length} patient
                  reviews
                </p>
              </div>

              <div className="space-y-2 sm:col-span-8">
                {RATING_DISTRIBUTION.map((bar) => (
                  <div key={bar.stars} className="flex items-center gap-3 text-xs">
                    <span className="w-10 text-[#3D5A64] tabular-nums">
                      {bar.stars} stars
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E8F4F8]">
                      <div
                        className="h-full rounded-full bg-[#0891B2]"
                        style={{ width: `${bar.percent}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-[#5B7680] tabular-nums">
                      {bar.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Filter bar */}
        <div
          role="tablist"
          aria-label="Filter patient reviews"
          className="mt-10 flex flex-wrap items-center gap-1 rounded-lg border border-[#DCEBEF] bg-white p-1 w-fit"
        >
          {REVIEW_FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={filter === item.key}
              onClick={() => setFilter(item.key)}
              className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                filter === item.key
                  ? 'bg-[#0E7490] text-white'
                  : 'text-[#5B7680] hover:text-[#0C2229]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Testimonial Grid */}
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((review) => (
            <article
              key={review.id}
              className="flex flex-col rounded-2xl border border-[#DCEBEF] bg-white p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className="flex items-center gap-0.5 text-[#0891B2]"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < review.rating ? 'fill-current' : 'opacity-25'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs text-[#5B7680]">{review.date}</span>
              </div>

              <h3 className="mt-4 font-display text-base font-semibold leading-snug text-[#0C2229]">
                &ldquo;{review.headline}&rdquo;
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[#3D5A64]">
                {review.outcome}
              </p>

              <div className="mt-auto border-t border-[#DCEBEF] pt-4 mt-6">
                <p className="text-sm font-medium text-[#0C2229]">
                  {review.patientName}
                </p>
                <p className="mt-0.5 text-xs text-[#5B7680]">
                  {review.treatment} · {review.doctorName}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Share a Review Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C2229]/45 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-modal-title"
            className="w-full max-w-lg rounded-2xl border border-[#DCEBEF] bg-white p-6 lg:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="review-modal-title"
                  className="font-display text-xl font-semibold text-[#0C2229]"
                >
                  Share your visit experience
                </h3>
                <p className="mt-1 text-xs text-[#5B7680]">
                  Your note helps neighbors feel confident booking their first visit.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close review form"
                onClick={() => setModalOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCEBEF] text-[#3D5A64] hover:bg-[#F4FAFC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <span className="block text-xs font-medium text-[#3D5A64]">
                  Overall rating
                </span>
                <div className="mt-1.5 flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      aria-label={`Rate ${num} stars`}
                      className="rounded-md p-1 text-[#0891B2] transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          num <= rating ? 'fill-current' : 'opacity-25'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-[#3D5A64]">
                    Your name
                  </span>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="e.g. Jordan Miller"
                    className="mt-1 w-full rounded-lg border border-[#C3DCE3] px-3.5 py-2 text-sm text-[#0C2229] focus:border-[#0891B2] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#3D5A64]">
                    Dentist visited
                  </span>
                  <select
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#C3DCE3] bg-white px-3.5 py-2 text-sm text-[#0C2229] focus:border-[#0891B2] focus:outline-none"
                  >
                    {DOCTORS.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-medium text-[#3D5A64]">
                    Treatment received
                  </span>
                  <input
                    type="text"
                    value={treatment}
                    onChange={(e) => setTreatment(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#C3DCE3] px-3.5 py-2 text-sm text-[#0C2229] focus:border-[#0891B2] focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#3D5A64]">
                    Category
                  </span>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as Review['category'])
                    }
                    className="mt-1 w-full rounded-lg border border-[#C3DCE3] bg-white px-3.5 py-2 text-sm text-[#0C2229] focus:border-[#0891B2] focus:outline-none"
                  >
                    <option value="preventive">Preventive &amp; Urgent</option>
                    <option value="cosmetic">Whitening &amp; Cosmetic</option>
                    <option value="restorative">Implants &amp; Crowns</option>
                    <option value="orthodontics">Clear Aligners</option>
                    <option value="family">Family Care</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-[#3D5A64]">
                  Headline summary
                </span>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="One sentence on how your visit felt"
                  className="mt-1 w-full rounded-lg border border-[#C3DCE3] px-3.5 py-2 text-sm text-[#0C2229] focus:border-[#0891B2] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#3D5A64]">
                  Details &amp; outcome
                </span>
                <textarea
                  rows={3}
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value)}
                  placeholder="Share what stood out about your comfort, care team, or result."
                  className="mt-1 w-full rounded-lg border border-[#C3DCE3] px-3.5 py-2 text-sm text-[#0C2229] focus:border-[#0891B2] focus:outline-none"
                />
              </label>

              {error && (
                <p className="text-xs font-medium text-[#B91C1C]">{error}</p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#DCEBEF] px-4 py-2 text-sm font-medium text-[#3D5A64] hover:bg-[#F4FAFC]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0E7490] px-5 py-2 text-sm font-medium text-white hover:bg-[#155E75]"
                >
                  Post Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
