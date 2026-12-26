import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { CARE_PACKAGES, FEE_SCHEDULE } from '../data/clinicData';
import { CoverageMode } from '../types/clinic';
import { formatCurrency } from '../utils/storage';

interface PricingSectionProps {
  onSelectPackage: (packageName: string, serviceId?: string) => void;
}

const COVERAGE_OPTIONS: { key: CoverageMode; label: string; factor: number; note: string }[] = [
  {
    key: 'self-pay',
    label: 'Standard Fee',
    factor: 1,
    note: 'Transparent direct pricing with zero hidden lab or sterilization fees.',
  },
  {
    key: 'insurance',
    label: 'Est. PPO Coverage',
    factor: 0.45,
    note: 'Illustrative estimate assuming typical 50–80% preventive & restorative benefits.',
  },
  {
    key: 'member',
    label: 'Wellness Member (-20%)',
    factor: 0.8,
    note: '20% courtesy savings across exams, whitening, crowns, and restorative care.',
  },
];

export const PricingSection: React.FC<PricingSectionProps> = ({
  onSelectPackage,
}) => {
  const [view, setView] = useState<'packages' | 'fees'>('packages');
  const [coverage, setCoverage] = useState<CoverageMode>('self-pay');

  const activeCoverage =
    COVERAGE_OPTIONS.find((opt) => opt.key === coverage) || COVERAGE_OPTIONS[0];

  const estimatePrice = (base: number, category?: string) => {
    if (coverage === 'self-pay') return base;
    if (coverage === 'member') return Math.round(base * 0.8);
    // Insurance estimate varies realistically by treatment category
    if (category === 'Preventive' || category === 'Urgent Care') {
      return Math.round(base * 0.2);
    }
    if (category === 'Cosmetic') {
      return base;
    }
    if (category === 'Orthodontics') {
      return Math.max(base - 1500, Math.round(base * 0.55));
    }
    return Math.round(base * 0.5);
  };

  return (
    <section id="packages" className="border-t border-[#DCEBEF] bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#0E7490]">
              Treatment Prices &amp; Packages
            </p>
            <h2
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#0C2229] lg:text-[36px]"
              style={{ textWrap: 'balance' }}
            >
              Upfront fees before any treatment begins.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* View switcher */}
            <div
              role="tablist"
              aria-label="Pricing view"
              className="inline-flex rounded-lg border border-[#DCEBEF] bg-[#F4FAFC] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={view === 'packages'}
                onClick={() => setView('packages')}
                className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  view === 'packages'
                    ? 'bg-white text-[#0C2229] shadow-sm'
                    : 'text-[#5B7680] hover:text-[#0C2229]'
                }`}
              >
                Care Packages
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={view === 'fees'}
                onClick={() => setView('fees')}
                className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  view === 'fees'
                    ? 'bg-white text-[#0C2229] shadow-sm'
                    : 'text-[#5B7680] hover:text-[#0C2229]'
                }`}
              >
                Individual Fees
              </button>
            </div>
          </div>
        </div>

        {/* Interactive estimator bar */}
        <div className="mt-8 flex flex-col gap-4 rounded-xl border border-[#DCEBEF] bg-[#F4FAFC] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-2 text-xs font-medium text-[#3D5A64]">
              Estimate by:
            </span>
            {COVERAGE_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setCoverage(opt.key)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  coverage === opt.key
                    ? 'bg-[#0E7490] text-white'
                    : 'bg-white text-[#3D5A64] hover:text-[#0C2229]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#5B7680]">{activeCoverage.note}</p>
        </div>

        {view === 'packages' ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {CARE_PACKAGES.map((pkg) => {
              const displayedPrice =
                pkg.id === 'essential-preventive'
                  ? estimatePrice(pkg.price, 'Preventive')
                  : pkg.id === 'breeze-whitening'
                  ? estimatePrice(pkg.price, 'Cosmetic')
                  : estimatePrice(pkg.price, 'Restorative');

              return (
                <article
                  key={pkg.id}
                  className={`flex flex-col rounded-2xl border p-7 transition-colors ${
                    pkg.recommended
                      ? 'border-[#0891B2] bg-[#ECFEFF]/45'
                      : 'border-[#DCEBEF] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-medium text-[#0E7490]">
                      {pkg.subtitle}
                    </p>
                    <span className="text-xs text-[#5B7680]">{pkg.duration}</span>
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#0C2229]">
                    {pkg.name}
                  </h3>

                  <div className="mt-5 flex items-baseline gap-2 border-b border-[#DCEBEF] pb-5">
                    <span className="font-display text-4xl font-semibold tracking-tight text-[#0C2229] tabular-nums">
                      {formatCurrency(displayedPrice)}
                    </span>
                    {displayedPrice !== pkg.price && (
                      <span className="text-sm text-[#5B7680] line-through tabular-nums">
                        {formatCurrency(pkg.price)}
                      </span>
                    )}
                    <span className="text-xs text-[#5B7680]">
                      {pkg.id === 'smile-makeover' ? 'starting' : 'est. total'}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-[#5B7680]">{pkg.billingNote}</p>

                  <p className="mt-4 text-sm leading-relaxed text-[#3D5A64]">
                    {pkg.summary}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {pkg.includes.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[#3D5A64]"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0891B2]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-7">
                    <p className="mb-4 text-xs text-[#5B7680]">
                      Ideal for: {pkg.idealFor}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectPackage(
                          pkg.name,
                          pkg.id === 'essential-preventive'
                            ? 'preventive-exam'
                            : pkg.id === 'breeze-whitening'
                            ? 'whitening-cosmetic'
                            : 'crowns-restorations'
                        )
                      }
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-medium transition-colors ${
                        pkg.recommended
                          ? 'bg-[#0E7490] text-white hover:bg-[#155E75]'
                          : 'border border-[#C3DCE3] bg-white text-[#0C2229] hover:border-[#0891B2] hover:bg-[#F4FAFC]'
                      }`}
                    >
                      Select {pkg.name}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 overflow-x-auto rounded-2xl border border-[#DCEBEF] bg-white">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#DCEBEF] bg-[#F4FAFC] text-xs font-medium text-[#5B7680]">
                  <th className="px-6 py-4">Procedure</th>
                  <th className="px-4 py-4">Category</th>
                  <th className="px-4 py-4">Duration</th>
                  <th className="px-4 py-4">Insurance Guide</th>
                  <th className="px-4 py-4 text-right">
                    {coverage === 'self-pay' ? 'Direct Fee' : 'Est. Out-of-Pocket'}
                  </th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCEBEF] text-sm">
                {FEE_SCHEDULE.map((row) => {
                  const est = estimatePrice(row.basePrice, row.category);
                  return (
                    <tr
                      key={row.id}
                      className="transition-colors hover:bg-[#F4FAFC]/60"
                    >
                      <td className="px-6 py-4 font-medium text-[#0C2229]">
                        {row.procedure}
                      </td>
                      <td className="px-4 py-4 text-[#5B7680]">{row.category}</td>
                      <td className="px-4 py-4 text-[#5B7680]">{row.duration}</td>
                      <td className="px-4 py-4 text-xs text-[#5B7680]">
                        {row.insuranceNote}
                      </td>
                      <td className="px-4 py-4 text-right font-medium text-[#0C2229] tabular-nums">
                        {formatCurrency(est)}
                        {est !== row.basePrice && (
                          <span className="ml-1.5 text-xs font-normal text-[#5B7680] line-through">
                            {formatCurrency(row.basePrice)}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectPackage(row.procedure, row.serviceId)}
                          className="text-xs font-medium text-[#0E7490] whitespace-nowrap hover:text-[#155E75] hover:underline"
                        >
                          Book
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Strategic mid-page CTA banner */}
        <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#DCEBEF] bg-[#0C2229] p-8 text-white md:flex-row md:items-center lg:p-10">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#67E8F9]">
              Complimentary Benefits Check
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white">
              Unsure what your dental plan covers?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#CFE5EB]">
              Add your insurance provider when booking online and our coordinators
              will send a plain-English cost breakdown before you arrive.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectPackage('Benefits & Treatment Consultation', 'preventive-exam')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0891B2] px-6 py-3 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#06B6D4] hover:text-[#0C2229]"
          >
            Book Free Cost Review
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
