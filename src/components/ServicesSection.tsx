import React, { useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { CLINIC_IMAGES, DOCTORS, SERVICES } from '../data/clinicData';
import { DentalService, ServiceCategory } from '../types/clinic';
import { formatCurrency } from '../utils/storage';
import { ResilientImage } from './ResilientImage';

interface ServicesSectionProps {
  onSelectServiceToBook: (serviceId: string, doctorId?: string) => void;
}

const CATEGORIES: { key: ServiceCategory; label: string }[] = [
  { key: 'all', label: 'All Care' },
  { key: 'preventive', label: 'Preventive' },
  { key: 'cosmetic', label: 'Cosmetic' },
  { key: 'restorative', label: 'Restorative' },
  { key: 'orthodontics', label: 'Orthodontics' },
];

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  onSelectServiceToBook,
}) => {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');
  const [activeService, setActiveService] = useState<DentalService | null>(null);

  const visibleServices =
    activeCategory === 'all'
      ? SERVICES
      : SERVICES.filter((s) => s.category === activeCategory);

  const activeDoctor = activeService
    ? DOCTORS.find((d) => d.id === activeService.leadDoctorId)
    : null;

  return (
    <section id="services" className="bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        {/* Header + interactive segmented filter */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#0E7490]">Dental Services</p>
            <h2
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0C2229] lg:text-[36px]"
              style={{ textWrap: 'balance' }}
            >
              Thoughtful treatments for every stage of oral health.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter dental services"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-[#DCEBEF] bg-[#F4FAFC] p-1"
          >
            {CATEGORIES.map((cat) => {
              const selected = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(cat.key)}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    selected
                      ? 'bg-white text-[#0C2229] shadow-sm'
                      : 'text-[#5B7680] hover:text-[#0C2229]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric bento grid when showing All, balanced grid when filtered */}
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleServices.map((service, index) => {
            const isHeroFeature = activeCategory === 'all' && index === 0;
            return (
              <article
                key={service.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border border-[#DCEBEF] bg-white transition-colors duration-150 hover:border-[#0891B2]/50 ${
                  isHeroFeature ? 'md:col-span-2 lg:grid lg:grid-cols-2' : ''
                }`}
              >
                {isHeroFeature && (
                  <div className="h-full overflow-hidden bg-[#F4FAFC]">
                    <ResilientImage
                      src={CLINIC_IMAGES.dentalSuite}
                      alt="Minimalist Maris Dental treatment suite with ergonomic white chair and soft cyan cabinetry"
                      fallbackLabel="Coastal Treatment Suite"
                      className="aspect-[4/3] w-full object-cover lg:h-full lg:aspect-auto"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-6 lg:p-7">
                  <div className="flex items-center gap-2 text-xs text-[#5B7680]">
                    <span className="font-medium text-[#0E7490] tabular-nums">
                      {service.number}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{service.duration}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      From {formatCurrency(service.priceFrom)}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-[#0C2229]">
                    {service.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#3D5A64]">
                    {service.summary}
                  </p>

                  {isHeroFeature && (
                    <ul className="mt-5 space-y-2 border-t border-[#DCEBEF] pt-5">
                      {service.includes.slice(0, 3).map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-[#3D5A64]"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0891B2]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
                    <button
                      type="button"
                      onClick={() => setActiveService(service)}
                      className="text-sm font-medium text-[#3D5A64] underline decoration-[#C3DCE3] underline-offset-4 transition-colors hover:text-[#0C2229] hover:decoration-[#0891B2]"
                    >
                      Treatment details
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onSelectServiceToBook(service.id, service.leadDoctorId)
                      }
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0E7490] whitespace-nowrap shrink-0 transition-colors hover:text-[#155E75]"
                    >
                      Book service
                      <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Service Detail Modal */}
      {activeService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C2229]/45 p-4 backdrop-blur-xs"
          onClick={() => setActiveService(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#DCEBEF] bg-white p-6 lg:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#5B7680]">
                  <span className="font-medium text-[#0E7490] tabular-nums">
                    {activeService.number}
                  </span>{' '}
                  · {activeService.duration} · From{' '}
                  <span className="tabular-nums">
                    {formatCurrency(activeService.priceFrom)}
                  </span>
                </p>
                <h3
                  id="service-modal-title"
                  className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#0C2229]"
                >
                  {activeService.title}
                </h3>
              </div>

              <button
                type="button"
                aria-label="Close service details"
                onClick={() => setActiveService(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCEBEF] text-[#3D5A64] transition-colors hover:bg-[#F4FAFC] hover:text-[#0C2229]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#3D5A64]">
              {activeService.description}
            </p>

            <div className="mt-6 border-t border-[#DCEBEF] pt-6">
              <h4 className="font-display text-sm font-semibold text-[#0C2229]">
                What&apos;s included
              </h4>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {activeService.includes.map((inc) => (
                  <li
                    key={inc}
                    className="flex items-start gap-2.5 text-sm text-[#3D5A64]"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0891B2]" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-[#DCEBEF] pt-6">
              <h4 className="font-display text-sm font-semibold text-[#0C2229]">
                How your visit unfolds
              </h4>
              <ol className="mt-3 space-y-3">
                {activeService.steps.map((step, i) => (
                  <li key={step.title} className="flex gap-3.5 text-sm">
                    <span className="font-display font-semibold text-[#0E7490] tabular-nums">
                      0{i + 1}
                    </span>
                    <div>
                      <p className="font-medium text-[#0C2229]">{step.title}</p>
                      <p className="mt-0.5 text-[#5B7680]">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 rounded-xl bg-[#F4FAFC] p-4 text-sm text-[#3D5A64]">
              <span className="font-medium text-[#0C2229]">Aftercare note: </span>
              {activeService.aftercare}
            </div>

            <div className="mt-7 flex flex-col gap-4 border-t border-[#DCEBEF] pt-6 sm:flex-row sm:items-center sm:justify-between">
              {activeDoctor && (
                <div className="text-sm text-[#5B7680]">
                  Lead specialist:{' '}
                  <span className="font-medium text-[#0C2229]">
                    {activeDoctor.name}
                  </span>{' '}
                  · {activeDoctor.nextAvailable}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  const s = activeService;
                  setActiveService(null);
                  onSelectServiceToBook(s.id, s.leadDoctorId);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0E7490] px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#155E75]"
              >
                Book This Treatment
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
