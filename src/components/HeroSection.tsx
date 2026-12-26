import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CLINIC_IMAGES } from '../data/clinicData';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onOpenBooking: () => void;
  appointmentCount: number;
}

const PROOF_METRICS = [
  { value: '14,200+', label: 'Patients cared for since 2014' },
  { value: '4.9 / 5', label: 'Verified average across 642 reviews' },
  { value: '4', label: 'Board-certified dental specialists' },
  { value: 'Same-day', label: 'Urgent relief & digital imaging' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenBooking,
  appointmentCount,
}) => {
  return (
    <section
      id="top"
      className="bg-gradient-to-b from-[#F4FAFC] via-white to-white"
    >
      <div className="mx-auto max-w-[1200px] px-6 pb-16 pt-10 lg:px-8 lg:pb-20 lg:pt-14">
        {/* 2-column balanced split */}
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="text-sm font-medium text-[#0E7490]">
              Coastal Preventive &amp; Cosmetic Dentistry
            </p>

            <h1
              className="mt-4 font-display font-semibold tracking-tight text-[#0C2229]"
              style={{
                fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                lineHeight: 1.1,
                textWrap: 'balance',
              }}
            >
              Calm, precise dental care by the bay.
            </h1>

            <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-[#3D5A64]">
              Unhurried appointments, warm-water AirFlow hygiene, and transparent
              upfront pricing in a sunlit harbor clinic built to put every patient
              at ease.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onOpenBooking}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0E7490] px-6 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#155E75]"
              >
                Book an Appointment
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href="#packages"
                className="text-sm font-medium text-[#0C2229] underline decoration-[#C3DCE3] underline-offset-4 whitespace-nowrap shrink-0 transition-colors hover:text-[#0E7490] hover:decoration-[#0891B2]"
              >
                View Care Packages
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#DCEBEF] pt-5 text-xs text-[#5B7680]">
              <span>480 Harborview Blvd, Suite 210</span>
              <span aria-hidden="true">·</span>
              <span>Mon–Sat 8:00 AM – 6:30 PM</span>
              <span aria-hidden="true">·</span>
              <span>Direct PPO Billing</span>
              {appointmentCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <a
                    href="#book"
                    className="font-medium text-[#0E7490] underline underline-offset-2"
                  >
                    {appointmentCount} saved{' '}
                    {appointmentCount === 1 ? 'visit' : 'visits'}
                  </a>
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="h-full overflow-hidden rounded-2xl border border-[#DCEBEF] bg-[#F4FAFC]">
              <ResilientImage
                src={CLINIC_IMAGES.heroInterior}
                alt="Sunlit Maris Dental reception lounge overlooking the ocean with white marble and translucent cyan glass panels"
                fallbackLabel="Maris Dental Coastal Lounge"
                className="aspect-[16/10] w-full object-cover lg:h-full lg:aspect-auto lg:min-h-[440px]"
                priority
              />
            </div>
          </div>
        </div>

        {/* Full-width 4-column clinic proof strip beneath the split */}
        <div className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-y border-[#DCEBEF] py-7 lg:mt-16 lg:grid-cols-4">
          {PROOF_METRICS.map((metric) => (
            <div key={metric.label}>
              <p className="font-display text-2xl font-semibold tracking-tight text-[#0C2229] tabular-nums lg:text-[28px]">
                {metric.value}
              </p>
              <p className="mt-1 text-sm text-[#5B7680]">{metric.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
