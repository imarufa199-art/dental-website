import React from 'react';

interface FooterProps {
  onOpenBooking: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenBooking }) => {
  return (
    <footer className="border-t border-[#DCEBEF] bg-[#0C2229] text-[#CFE5EB]">
      <div className="mx-auto max-w-[1200px] px-6 py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="#top"
              className="font-display text-xl font-semibold tracking-tight text-white"
            >
              Maris Dental
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#A7C8D2]">
              Modern coastal dentistry pairing AirFlow preventive care, digital
              imaging, and calm restorative artistry with transparent upfront
              pricing.
            </p>
            <button
              type="button"
              onClick={onOpenBooking}
              className="mt-5 rounded-lg bg-[#0891B2] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#06B6D4] hover:text-[#0C2229]"
            >
              Book an Appointment
            </button>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white">
              Clinic
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#A7C8D2]">
              <li>
                <a href="#services" className="hover:text-white">
                  Dental Services
                </a>
              </li>
              <li>
                <a href="#doctors" className="hover:text-white">
                  Our Specialists
                </a>
              </li>
              <li>
                <a href="#packages" className="hover:text-white">
                  Prices &amp; Packages
                </a>
              </li>
              <li>
                <a href="#reviews" className="hover:text-white">
                  Patient Reviews
                </a>
              </li>
              <li>
                <a href="#book" className="hover:text-white">
                  Book Online
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white">
              Hours
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#A7C8D2] tabular-nums">
              <li>Monday – Friday: 8:00 AM – 6:30 PM</li>
              <li>Saturday: 9:00 AM – 3:00 PM</li>
              <li>Sunday: Closed (Emergency line open)</li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white">
              Contact
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#A7C8D2]">
              <li className="tabular-nums">(415) 555-0180</li>
              <li>hello@marisdental.example</li>
              <li>480 Harborview Blvd, Suite 210</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-[#8BB2BE] sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} Maris Dental. All rights reserved.</p>
          <p>
            Same-day urgent care available · Accepting major PPO dental plans
          </p>
        </div>
      </div>
    </footer>
  );
};
