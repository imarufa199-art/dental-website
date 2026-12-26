import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { DOCTORS } from '../data/clinicData';
import { Doctor } from '../types/clinic';
import { formatCurrency } from '../utils/storage';
import { ResilientImage } from './ResilientImage';

interface DoctorsSectionProps {
  onBookDoctor: (doctorId: string) => void;
}

export const DoctorsSection: React.FC<DoctorsSectionProps> = ({
  onBookDoctor,
}) => {
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  return (
    <section id="doctors" className="border-t border-[#DCEBEF] bg-[#F4FAFC] py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#0E7490]">Our Specialists</p>
            <h2
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0C2229] lg:text-[36px]"
              style={{ textWrap: 'balance' }}
            >
              Clinicians who listen before picking up an instrument.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#5B7680]">
            Every specialist collaborates under one roof, so preventive check-ups,
            orthodontics, and restorative plans stay seamlessly coordinated.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {DOCTORS.map((doctor) => (
            <article
              key={doctor.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#DCEBEF] bg-white transition-colors duration-150 hover:border-[#0891B2]/50"
            >
              <button
                type="button"
                onClick={() => setSelectedDoctor(doctor)}
                className="group relative block overflow-hidden bg-[#E8F4F8] text-left"
                aria-label={`View profile for ${doctor.name}`}
              >
                <ResilientImage
                  src={doctor.image}
                  alt={`Portrait of ${doctor.name}, ${doctor.role}`}
                  fallbackLabel={doctor.name}
                  className="aspect-[3/4] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  objectPosition="object-top"
                />
              </button>

              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs text-[#5B7680]">
                  <span>{doctor.credentials}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="tabular-nums">{doctor.experienceYears} yrs</span>
                </p>

                <h3 className="mt-1.5 font-display text-lg font-semibold tracking-tight text-[#0C2229]">
                  {doctor.name}
                </h3>

                <p className="mt-0.5 text-sm text-[#3D5A64]">{doctor.role}</p>

                <p className="mt-3 text-xs text-[#5B7680]">
                  {doctor.specialties.join(' · ')}
                </p>

                <div className="mt-auto border-t border-[#DCEBEF] pt-4 mt-5">
                  <p className="text-xs text-[#5B7680]">
                    Next open:{' '}
                    <span className="font-medium text-[#0C2229]">
                      {doctor.nextAvailable}
                    </span>
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedDoctor(doctor)}
                      className="text-xs font-medium text-[#3D5A64] underline decoration-[#C3DCE3] underline-offset-4 hover:text-[#0C2229]"
                    >
                      View profile
                    </button>

                    <button
                      type="button"
                      onClick={() => onBookDoctor(doctor.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#0E7490] whitespace-nowrap shrink-0 hover:text-[#155E75]"
                    >
                      Book {doctor.shortName}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Doctor Profile Modal */}
      {selectedDoctor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C2229]/45 p-4 backdrop-blur-xs"
          onClick={() => setSelectedDoctor(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="doctor-modal-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#DCEBEF] bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid sm:grid-cols-12">
              <div className="bg-[#E8F4F8] sm:col-span-5">
                <ResilientImage
                  src={selectedDoctor.image}
                  alt={selectedDoctor.name}
                  fallbackLabel={selectedDoctor.name}
                  className="aspect-[3/4] h-full w-full object-cover"
                  objectPosition="object-top"
                />
              </div>

              <div className="flex flex-col p-6 sm:col-span-7 lg:p-7">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#5B7680]">
                      {selectedDoctor.credentials} ·{' '}
                      <span className="tabular-nums">
                        {selectedDoctor.experienceYears} years experience
                      </span>
                    </p>
                    <h3
                      id="doctor-modal-title"
                      className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#0C2229]"
                    >
                      {selectedDoctor.name}
                    </h3>
                    <p className="mt-0.5 text-sm font-medium text-[#0E7490]">
                      {selectedDoctor.role}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close doctor profile"
                    onClick={() => setSelectedDoctor(null)}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCEBEF] text-[#3D5A64] hover:bg-[#F4FAFC]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#3D5A64]">
                  {selectedDoctor.bio}
                </p>

                <div className="mt-5 border-t border-[#DCEBEF] pt-4">
                  <h4 className="font-display text-xs font-semibold text-[#0C2229]">
                    Education &amp; Credentials
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-sm text-[#5B7680]">
                    {selectedDoctor.education.map((edu) => (
                      <li key={edu}>{edu}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 text-xs text-[#5B7680]">
                  Languages:{' '}
                  <span className="font-medium text-[#0C2229]">
                    {selectedDoctor.languages}
                  </span>{' '}
                  · Consultation:{' '}
                  <span className="font-medium text-[#0C2229] tabular-nums">
                    {formatCurrency(selectedDoctor.consultationFee)}
                  </span>
                </div>

                <div className="mt-auto pt-6">
                  <button
                    type="button"
                    onClick={() => {
                      const id = selectedDoctor.id;
                      setSelectedDoctor(null);
                      onBookDoctor(id);
                    }}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0E7490] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#155E75]"
                  >
                    Schedule with {selectedDoctor.shortName}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
