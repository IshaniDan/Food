import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Info,
  PackageCheck,
  Search,
  ShieldCheck,
  Truck,
  Utensils,
  FileEdit,
} from 'lucide-react';
import { IMAGE_ASSETS } from '../data/seedData';
import { usePlatform } from '../context/PlatformContext';
import { ResilientImage } from './ResilientImage';
import { PortalSwitchModal } from './PortalSwitchModal';

export function LandingPage() {
  const { state, loginAsRole } = usePlatform();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'portals' | 'login' | 'register'>('portals');

  // Compute transparent impact stats derived from stored state + seed baseline
  const confirmedDeliveries = state.donations.filter(
    (d) => d.status === 'Delivered' && d.currentStepIndex >= 6,
  );
  const totalPickups = state.baselineCompletedPickups + confirmedDeliveries.length;
  const totalMeals =
    state.baselineMealsProvided +
    confirmedDeliveries.reduce((sum, d) => sum + d.estimatedMeals, 0);
  const totalKg =
    state.baselineFoodDivertedKg +
    confirmedDeliveries.reduce((sum, d) => sum + d.weightKg, 0);
  const verifiedNgosCount =
    8 +
    state.verifications.filter((v) => v.entityType === 'NGO' && v.status === 'Approved').length +
    1; // 9 verified in seed

  const openModal = (tab: 'portals' | 'login' | 'register') => {
    setModalTab(tab);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Top Public Navigation — Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-light-on-surface whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
          >
            SecondServe
          </a>

          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6">
            <a
              href="#problem"
              className="font-body text-sm text-light-on-surface-variant hover:text-light-primary hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              About Us
            </a>
            <a
              href="#how-it-works"
              className="font-body text-sm text-light-on-surface-variant hover:text-light-primary hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#guidelines"
              className="font-body text-sm text-light-on-surface-variant hover:text-light-primary hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Food Guidelines
            </a>
            <a
              href="#impact"
              className="font-body text-sm text-light-on-surface-variant hover:text-light-primary hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Impact
            </a>
            <a
              href="#contact"
              className="font-body text-sm text-light-on-surface-variant hover:text-light-primary hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Contact Us
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openModal('portals')}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-xs font-bold hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0"
            >
              Portal Login
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-light-outline-variant bg-light-surface">
          <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center gap-6 fade-enter">
              <div className="flex flex-wrap items-center gap-2 text-xs font-label font-bold text-light-secondary">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>RNS Institute of Technology</span>
                <span aria-hidden="true">·</span>
                <span>Bengaluru Food Rescue</span>
              </div>

              <h1 className="font-display text-[36px] md:text-[48px] leading-[1.12] tracking-[-0.015em] font-semibold text-light-on-surface text-balance">
                Good Food Deserves a Second Chance.
              </h1>

              <p className="font-body text-base leading-relaxed text-light-on-surface-variant max-w-prose">
                Connecting surplus food with communities that need it. A transparent, coordinated approach to reducing food waste and supporting hunger relief.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => loginAsRole('donor')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  <Utensils className="w-4 h-4" aria-hidden="true" />
                  <span>Donate Food</span>
                </button>

                <button
                  type="button"
                  onClick={() => loginAsRole('ngo')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low font-label text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  <span>Find Food</span>
                </button>

                <button
                  type="button"
                  onClick={() => loginAsRole('volunteer')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded text-light-secondary hover:bg-light-surface-container-low font-label text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  <Truck className="w-4 h-4" aria-hidden="true" />
                  <span>Join as Volunteer</span>
                </button>
              </div>

              <div className="pt-2 border-t border-light-outline-variant flex flex-wrap items-center gap-4 text-xs text-light-on-surface-variant">
                <span>Role Portals:</span>
                <button
                  type="button"
                  onClick={() => loginAsRole('donor')}
                  className="font-label font-bold text-light-primary hover:underline whitespace-nowrap"
                >
                  Donor Portal
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => loginAsRole('ngo')}
                  className="font-label font-bold text-light-primary hover:underline whitespace-nowrap"
                >
                  NGO Portal
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => loginAsRole('volunteer')}
                  className="font-label font-bold text-light-primary hover:underline whitespace-nowrap"
                >
                  Volunteer Dispatch
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => loginAsRole('admin')}
                  className="font-label font-bold text-light-primary hover:underline whitespace-nowrap"
                >
                  Admin Control Panel
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container-low flex flex-col">
                <ResilientImage
                  src={IMAGE_ASSETS.heroCommunityFood}
                  alt="Freshly prepared vegetarian meals packed in clean stainless steel containers for community distribution"
                  className="w-full h-72 lg:flex-1 object-cover"
                />
                <div className="px-6 py-4 bg-light-surface-container-lowest border-t border-light-outline-variant flex items-center justify-between gap-4">
                  <span className="font-body text-xs text-light-on-surface-variant">
                    Packed in sealed food-grade containers with preparation timestamps
                  </span>
                  <span className="font-label text-xs font-bold text-light-primary whitespace-nowrap">
                    FSSAI Aligned
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Problem Introduction */}
        <section id="problem" className="border-b border-light-outline-variant bg-light-surface-container-low">
          <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 flex flex-col gap-2">
              <h2 className="font-display text-[28px] md:text-[36px] leading-[1.18] tracking-[-0.015em] font-semibold text-light-on-surface text-balance">
                Why surplus food rarely reaches the people who need it
              </h2>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-2">
                <h3 className="font-headline text-lg font-bold text-light-on-surface">
                  Perishable time windows
                </h3>
                <p className="font-body text-sm leading-relaxed text-light-on-surface-variant">
                  Restaurants, hostels, and event kitchens often have safe, unserved meals at the end of service, but lack a fast, verified way to notify nearby shelters before food spoils.
                </p>
              </div>
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-2">
                <h3 className="font-headline text-lg font-bold text-light-on-surface">
                  Coordination &amp; accountability gaps
                </h3>
                <p className="font-body text-sm leading-relaxed text-light-on-surface-variant">
                  Ad-hoc phone calls lead to duplicate claims, unclear packaging standards, and unconfirmed deliveries. SecondServe centralises verification, matching, and handover logs.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Step-by-Step Donation Process */}
        <section id="how-it-works" className="border-b border-light-outline-variant bg-light-surface">
          <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col gap-8">
            <div className="max-w-2xl flex flex-col gap-2">
              <h2 className="font-display text-[28px] md:text-[36px] leading-[1.18] tracking-[-0.015em] font-semibold text-light-on-surface text-balance">
                A structured four-stage rescue lifecycle
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant">
                Every donation moves through documented status transitions with human food-safety oversight and single-claim locking.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-light-secondary">01. Listing</span>
                  <FileEdit className="w-5 h-5 text-light-primary" aria-hidden="true" />
                </div>
                <h3 className="font-headline text-lg font-bold text-light-on-surface">
                  Donor Lists Surplus
                </h3>
                <p className="font-body text-sm leading-relaxed text-light-on-surface-variant">
                  Kitchens log food category, preparation time, packaging condition, collection deadline, and estimated portions.
                </p>
              </article>

              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-light-secondary">02. Verification</span>
                  <ClipboardCheck className="w-5 h-5 text-light-primary" aria-hidden="true" />
                </div>
                <h3 className="font-headline text-lg font-bold text-light-on-surface">
                  Safety &amp; NGO Matching
                </h3>
                <p className="font-body text-sm leading-relaxed text-light-on-surface-variant">
                  Rule-based eligibility checks flag missing details. Verified NGOs are ranked by distance, urgency, and receiving capacity.
                </p>
              </article>

              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-light-secondary">03. Dispatch</span>
                  <Truck className="w-5 h-5 text-light-primary" aria-hidden="true" />
                </div>
                <h3 className="font-headline text-lg font-bold text-light-on-surface">
                  Volunteer Pickup
                </h3>
                <p className="font-body text-sm leading-relaxed text-light-on-surface-variant">
                  Once an NGO accepts, a volunteer accepts the assignment and logs collection and transit milestones step by step.
                </p>
              </article>

              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-light-secondary">04. Handover</span>
                  <CheckCircle2 className="w-5 h-5 text-light-primary" aria-hidden="true" />
                </div>
                <h3 className="font-headline text-lg font-bold text-light-on-surface">
                  Receipt Confirmed
                </h3>
                <p className="font-body text-sm leading-relaxed text-light-on-surface-variant">
                  The receiving NGO confirms delivery condition and quantity, closing the audit trail and updating impact records.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Donor & NGO Benefits */}
        <section className="border-b border-light-outline-variant bg-light-surface-container-low">
          <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 flex flex-col gap-4 justify-between">
              <div className="flex flex-col gap-4">
                <h2 className="font-display text-[28px] leading-[1.2] font-semibold text-light-on-surface">
                  For Food Donors
                </h2>
                <p className="font-body text-sm text-light-on-surface-variant">
                  Built for restaurants, hotels, supermarkets, college hostels, and event organisers.
                </p>
                <ul className="flex flex-col gap-2.5 font-body text-sm text-light-on-surface">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-light-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <span>Submit surplus listings in under two minutes with clear handling notes.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-light-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <span>Track every status from Listed and Matched through Collected and Delivered.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-light-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <span>Maintain searchable donation history and documented handover records.</span>
                  </li>
                </ul>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => loginAsRole('donor')}
                  className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface font-label text-xs font-bold text-light-primary hover:bg-light-surface-container-low"
                >
                  Open Donor Portal
                </button>
              </div>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 flex flex-col gap-4 justify-between">
              <div className="flex flex-col gap-4">
                <h2 className="font-display text-[28px] leading-[1.2] font-semibold text-light-on-surface">
                  For Verified NGOs &amp; Shelters
                </h2>
                <p className="font-body text-sm text-light-on-surface-variant">
                  Designed for registered NGOs, orphanages, shelters, and community kitchens.
                </p>
                <ul className="flex flex-col gap-2.5 font-body text-sm text-light-on-surface">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-light-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <span>Receive transparent match recommendations based on distance and capacity.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-light-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <span>Review preparation times, freshness declarations, and deadlines before accepting.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-light-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <span>Prevent double-claiming with atomic lock-on-accept coordination.</span>
                  </li>
                </ul>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => loginAsRole('ngo')}
                  className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface font-label text-xs font-bold text-light-primary hover:bg-light-surface-container-low"
                >
                  Open NGO Portal
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Impact Statistics */}
        <section id="impact" className="border-b border-light-outline-variant bg-light-surface">
          <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col gap-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="font-display text-[28px] md:text-[36px] leading-[1.18] tracking-[-0.015em] font-semibold text-light-on-surface">
                  Transparent Impact Reporting
                </h2>
                <p className="font-body text-sm text-light-on-surface-variant max-w-2xl">
                  All platform metrics are derived strictly from stored records, separating verified deliveries from estimated portion counts.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-warning-container text-on-warning-container font-label text-xs font-bold self-start">
                <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Demonstration seed dataset</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-1">
                <span className="font-label text-xs font-bold text-light-on-surface-variant">
                  Verified Completed Pickups
                </span>
                <span className="font-display text-[36px] leading-tight font-semibold text-light-primary tabular-nums">
                  {totalPickups}
                </span>
                <span className="font-body text-xs text-light-on-surface-variant">
                  Confirmed by recipient NGOs
                </span>
              </article>

              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-1">
                <span className="font-label text-xs font-bold text-light-on-surface-variant">
                  Estimated Meals Provided
                </span>
                <span className="font-display text-[36px] leading-tight font-semibold text-light-on-surface tabular-nums">
                  ~{totalMeals.toLocaleString('en-IN')}
                </span>
                <span className="font-body text-xs text-light-on-surface-variant">
                  Estimated from donor portion logs
                </span>
              </article>

              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-1">
                <span className="font-label text-xs font-bold text-light-on-surface-variant">
                  Admin-Verified NGOs
                </span>
                <span className="font-display text-[36px] leading-tight font-semibold text-light-on-surface tabular-nums">
                  {verifiedNgosCount}
                </span>
                <span className="font-body text-xs text-light-on-surface-variant">
                  Active in Bengaluru South &amp; West
                </span>
              </article>

              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-1">
                <span className="font-label text-xs font-bold text-light-on-surface-variant">
                  Estimated Food Diverted
                </span>
                <span className="font-display text-[36px] leading-tight font-semibold text-light-on-surface tabular-nums">
                  ~{totalKg} kg
                </span>
                <span className="font-body text-xs text-light-on-surface-variant">
                  Based on declared batch weights
                </span>
              </article>
            </div>
          </div>
        </section>

        {/* Food Donation Guidelines */}
        <section id="guidelines" className="bg-light-surface-container-low border-b border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col gap-2">
              <h2 className="font-display text-[28px] md:text-[36px] leading-[1.18] tracking-[-0.015em] font-semibold text-light-on-surface">
                Food Safety First, Always
              </h2>
              <p className="font-body text-sm leading-relaxed text-light-on-surface-variant">
                SecondServe never relies on automated image recognition to declare food safe. Every listing requires explicit preparation timestamps, storage details, and human review aligned with FSSAI surplus food guidelines.
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-2">
                <Clock className="w-5 h-5 text-light-primary" aria-hidden="true" />
                <h3 className="font-title text-base font-bold text-light-on-surface">Clear Deadlines</h3>
                <p className="font-body text-xs leading-relaxed text-light-on-surface-variant">
                  Expired or missing safe-consumption windows are automatically flagged.
                </p>
              </div>
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-2">
                <PackageCheck className="w-5 h-5 text-light-primary" aria-hidden="true" />
                <h3 className="font-title text-base font-bold text-light-on-surface">Sealed Packaging</h3>
                <p className="font-body text-xs leading-relaxed text-light-on-surface-variant">
                  Food must be stored in clean, covered, food-grade containers.
                </p>
              </div>
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-2">
                <ShieldCheck className="w-5 h-5 text-light-primary" aria-hidden="true" />
                <h3 className="font-title text-base font-bold text-light-on-surface">Human Oversight</h3>
                <p className="font-body text-xs leading-relaxed text-light-on-surface-variant">
                  Administrators review flagged items and verify every NGO account.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer id="contact" className="bg-light-primary text-light-on-primary">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-1">
            <span className="font-display text-lg font-semibold">
              SecondServe — Food Waste Reduction &amp; Donation Platform
            </span>
            <span className="font-body text-xs text-light-on-primary-container">
              Developed by CSE Students, RNS Institute of Technology, Channasandra, Bengaluru.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6 font-body text-xs text-light-on-primary-container">
            <a href="#problem" className="hover:text-light-on-primary">About Us</a>
            <a href="#guidelines" className="hover:text-light-on-primary">Safety Guidelines</a>
            <a href="#impact" className="hover:text-light-on-primary">Impact</a>
            <button
              type="button"
              onClick={() => openModal('register')}
              className="hover:text-light-on-primary font-bold"
            >
              Register Organisation
            </button>
          </div>
        </div>
      </footer>

      <PortalSwitchModal
        open={modalOpen}
        initialTab={modalTab}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
