import React, { useState } from 'react';
import {
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  Handshake,
  History,
  Home,
  LayoutDashboard,
  ShieldCheck,
  ThumbsUp,
  Truck,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { DonationRecord } from '../types/secondServe';
import { PortalSwitchModal } from './PortalSwitchModal';
import { ResilientImage } from './ResilientImage';
import { StatusBadge } from './StatusBadge';

type NgoTab =
  | 'overview'
  | 'available'
  | 'recommended'
  | 'requests'
  | 'accepted'
  | 'coordination'
  | 'history'
  | 'notifications'
  | 'profile';

export function NgoDashboard() {
  const {
    state,
    logoutToLanding,
    ngoAcceptDonation,
    ngoDeclineMatch,
    ngoConfirmReceipt,
    updateNgoCapacity,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePlatform();

  const [tab, setTab] = useState<NgoTab>('overview');
  const [portalModalOpen, setPortalModalOpen] = useState(false);
  const [capacityModalOpen, setCapacityModalOpen] = useState(false);
  const [detailDonation, setDetailDonation] = useState<DonationRecord | null>(null);
  const [confirmReceiptTarget, setConfirmReceiptTarget] = useState<DonationRecord | null>(null);
  const [receiptNote, setReceiptNote] = useState(
    'Confirmed all containers sealed and warm upon arrival.',
  );

  const [totalCapInput, setTotalCapInput] = useState(String(state.ngoProfile.totalCapacityMeals));
  const [usedCapInput, setUsedCapInput] = useState(String(state.ngoProfile.usedCapacityMeals));

  const openCapacity = Math.max(
    0,
    state.ngoProfile.totalCapacityMeals - state.ngoProfile.usedCapacityMeals,
  );

  const availablePool = state.donations.filter((d) =>
    ['Listed', 'Matched'].includes(d.status),
  );
  const acceptedForNgo = state.donations.filter(
    (d) =>
      d.matchedNgoName === state.ngoProfile.name &&
      ['Matched', 'Pickup Assigned', 'Collected', 'In Transit'].includes(d.status),
  );
  const incomingDeliveries = state.donations.filter(
    (d) =>
      d.matchedNgoName === state.ngoProfile.name &&
      ['Pickup Assigned', 'Collected', 'In Transit'].includes(d.status),
  );
  const awaitingSignoff = state.donations.filter(
    (d) =>
      d.matchedNgoName === state.ngoProfile.name &&
      d.status === 'Delivered' &&
      d.currentStepIndex < 6,
  );
  const completedHistory = state.donations.filter(
    (d) => d.status === 'Delivered' && d.currentStepIndex >= 6,
  );

  const topRecommended =
    availablePool.find((d) => d.id === 'DON-2051') ||
    availablePool.find((d) => d.estimatedMeals <= openCapacity) ||
    availablePool[0];

  const unreadNgoAlerts = state.notifications.filter((n) => n.role === 'ngo' && !n.read);

  const mealsReceivedEst =
    580 + completedHistory.reduce((acc, d) => acc + d.estimatedMeals, 0);

  const handleSaveCapacity = (e: React.FormEvent) => {
    e.preventDefault();
    updateNgoCapacity(
      parseInt(totalCapInput, 10) || 200,
      parseInt(usedCapInput, 10) || 60,
    );
    setCapacityModalOpen(false);
  };

  const handleConfirmReceiptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmReceiptTarget) return;
    ngoConfirmReceipt(confirmReceiptTarget.id, receiptNote);
    setConfirmReceiptTarget(null);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface-container-low text-light-on-surface">
      {/* NGO Sidebar Navigation */}
      <aside className="w-full lg:w-64 shrink-0 bg-light-surface border-b lg:border-b-0 lg:border-r border-light-outline-variant flex flex-col justify-between lg:min-h-screen">
        <div className="p-6 flex flex-col gap-6">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
              <Handshake className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="font-display text-lg font-bold text-light-on-surface leading-none">
                SecondServe
              </span>
              <span className="font-label text-[11px] font-bold text-light-secondary">
                NGO Recipient Portal
              </span>
            </div>
          </div>

          <nav aria-label="NGO Navigation" className="flex flex-col gap-1">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'available', label: 'Available Donations', icon: UtensilsCrossed },
              {
                id: 'recommended',
                label: 'Recommended Matches',
                icon: ThumbsUp,
                badge: availablePool.length,
              },
              { id: 'requests', label: 'My Requests', icon: Clock },
              { id: 'accepted', label: 'Accepted Donations', icon: CheckCircle2 },
              { id: 'coordination', label: 'Pickup Coordination', icon: Truck },
              { id: 'history', label: 'Delivery History', icon: History },
              {
                id: 'notifications',
                label: 'Notifications',
                icon: Bell,
                badge: unreadNgoAlerts.length,
              },
              { id: 'profile', label: 'Organisation Profile', icon: Building2 },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as NgoTab)}
                  className={`flex items-center justify-between px-4 py-2 rounded text-left transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-light-primary text-light-on-primary font-label text-xs font-bold'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low font-body text-sm'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded font-label text-[11px] font-bold tabular-nums ${
                        isActive
                          ? 'bg-light-on-primary text-light-primary'
                          : 'bg-light-secondary-container text-light-on-secondary-container'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setPortalModalOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded text-xs font-label font-bold text-light-primary hover:bg-light-surface-container-low"
            >
              <Handshake className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Switch Role Portal</span>
            </button>
            <button
              type="button"
              onClick={logoutToLanding}
              className="flex items-center gap-2 px-3 py-1.5 rounded text-xs font-body text-light-on-surface-variant hover:bg-light-surface-container-low"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Public Site</span>
            </button>
          </div>
        </div>

        <div className="p-6 border-t border-light-outline-variant flex items-center gap-2.5">
          <div className="w-9 h-9 rounded bg-success-container text-on-success-container flex items-center justify-center font-label text-xs font-bold shrink-0">
            BC
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-xs font-bold text-light-on-surface truncate">
              {state.ngoProfile.name}
            </span>
            <span className="font-body text-xs text-success">Admin Verified NGO</span>
          </div>
        </div>
      </aside>

      {/* Main NGO Workspace */}
      <main className="flex-1 p-6 lg:p-8 flex flex-col gap-6 max-w-7xl">
        {/* Header + Capacity Bar */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-[28px] leading-tight font-semibold text-light-on-surface">
                Recipient Overview
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-success-container text-on-success-container font-label text-[11px] font-bold">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Verified Organisation</span>
              </span>
            </div>
            <p className="font-body text-sm text-light-on-surface-variant">
              Review matched surplus food near {state.ngoProfile.location} and manage receiving capacity.
            </p>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg px-4 py-2.5 flex items-center gap-4 shrink-0">
            <div className="flex flex-col">
              <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                Current Receiving Capacity
              </span>
              <span className="font-title text-sm font-bold text-light-on-surface tabular-nums">
                {openCapacity} / {state.ngoProfile.totalCapacityMeals} meals open
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setTotalCapInput(String(state.ngoProfile.totalCapacityMeals));
                setUsedCapInput(String(state.ngoProfile.usedCapacityMeals));
                setCapacityModalOpen(true);
              }}
              className="px-3 py-1.5 rounded border border-light-outline-variant text-light-primary font-label text-xs font-bold hover:bg-light-surface-container-low whitespace-nowrap"
            >
              Update Capacity
            </button>
          </div>
        </header>

        {tab === 'overview' && (
          <>
            {/* 6 NGO KPI Cards */}
            <section aria-label="NGO Summary Metrics" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Available Nearby
                </span>
                <span className="font-display text-[28px] font-semibold text-light-primary tabular-nums">
                  {availablePool.length + 2}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Pending Requests
                </span>
                <span className="font-display text-[28px] font-semibold text-light-on-surface tabular-nums">
                  {availablePool.filter((d) => d.status === 'Matched').length}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Accepted Donations
                </span>
                <span className="font-display text-[28px] font-semibold text-light-on-surface tabular-nums">
                  {acceptedForNgo.length + 1}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Incoming Deliveries
                </span>
                <span className="font-display text-[28px] font-semibold text-warning tabular-nums">
                  {incomingDeliveries.length}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Meals Received (Est.)
                </span>
                <span className="font-display text-[28px] font-semibold text-success tabular-nums">
                  ~{mealsReceivedEst}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Open Capacity
                </span>
                <span className="font-display text-[28px] font-semibold text-light-on-surface tabular-nums">
                  {openCapacity}
                </span>
              </article>
            </section>

            {/* Awaiting Delivery Sign-off Alert if volunteer marked delivered */}
            {awaitingSignoff.length > 0 && (
              <section className="bg-success-container/40 border border-success rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="font-label text-xs font-bold text-success">
                    Volunteer Delivery Arrived · Handover Sign-Off Required
                  </span>
                  <h2 className="font-headline text-base font-bold text-light-on-surface">
                    {awaitingSignoff[0].foodName} ({awaitingSignoff[0].id})
                  </h2>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Delivered by {awaitingSignoff[0].volunteerName}. Confirm food condition and container count to complete the audit record.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmReceiptTarget(awaitingSignoff[0])}
                  className="px-4 py-2 rounded bg-success text-on-success font-label text-xs font-bold shrink-0"
                >
                  Confirm Receipt
                </button>
              </section>
            )}

            {/* Recommended Match Banner */}
            {topRecommended && (
              <section
                aria-label="Recommended Match"
                className="bg-light-surface-container-lowest border border-light-primary rounded-lg p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-light-primary text-light-on-primary font-label text-[11px] font-bold">
                      Top Recommended Match · {topRecommended.distanceKm} km away · Capacity Fit
                    </span>
                    <span className="font-mono text-xs text-light-on-surface-variant">
                      {topRecommended.id}
                    </span>
                  </div>
                  <h2 className="font-headline text-lg font-bold text-light-on-surface">
                    {topRecommended.foodName} — {topRecommended.weightKg} kg (~{topRecommended.estimatedMeals} meals)
                  </h2>
                  <p className="font-body text-sm text-light-on-surface-variant">
                    Recommended because this organisation is {topRecommended.distanceKm} km away, has sufficient receiving capacity ({openCapacity} open), and can collect before the {topRecommended.deadline} deadline.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => ngoDeclineMatch(topRecommended.id)}
                    className="px-4 py-2 rounded border border-light-outline-variant text-light-on-surface font-label text-xs font-bold hover:bg-light-surface-container-low whitespace-nowrap"
                  >
                    Decline Match
                  </button>
                  <button
                    type="button"
                    onClick={() => ngoAcceptDonation(topRecommended.id)}
                    className="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-xs font-bold hover:bg-light-primary-container whitespace-nowrap"
                  >
                    Accept Donation
                  </button>
                </div>
              </section>
            )}

            {/* Available Donations Grid */}
            <section className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-lg font-bold text-light-on-surface">
                  Available Surplus Donations
                </h2>
                <span className="font-body text-xs text-light-on-surface-variant">
                  Sorted by urgency &amp; proximity
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
                {state.donations
                  .filter((d) => ['Listed', 'Matched', 'Pickup Assigned'].includes(d.status))
                  .slice(0, 6)
                  .map((d) => (
                    <article
                      key={d.id}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <ResilientImage
                          src={d.imageUrl}
                          alt={d.foodName}
                          fallbackLabel={d.foodName}
                          className="w-full h-44 object-cover"
                        />
                        <div className="p-5 flex flex-col gap-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-title text-base font-bold text-light-on-surface">
                              {d.foodName}
                            </h3>
                            <span
                              className={`px-2 py-0.5 rounded font-label text-[11px] font-bold whitespace-nowrap ${
                                d.deadline.includes('21:')
                                  ? 'bg-warning-container text-on-warning-container'
                                  : 'bg-light-secondary-container text-light-on-secondary-container'
                              }`}
                            >
                              {d.deadline.replace('Today, ', 'By ')}
                            </span>
                          </div>
                          <p className="font-body text-xs text-light-on-surface-variant">
                            {d.donorName} · {d.donorLocation} ({d.distanceKm} km)
                          </p>
                          <div className="grid grid-cols-2 gap-1.5 pt-1 font-body text-xs text-light-on-surface tabular-nums">
                            <span>
                              Qty: <strong>{d.weightKg} kg</strong>
                            </span>
                            <span>
                              Est. Meals: <strong>~{d.estimatedMeals}</strong>
                            </span>
                            <span>
                              Status: <strong>{d.status}</strong>
                            </span>
                            <span>
                              Prep: <strong>{d.prepTime}</strong>
                            </span>
                          </div>
                          <p className="font-body text-xs text-light-on-surface-variant">
                            Freshness: {d.packagingNote}
                          </p>
                        </div>
                      </div>
                      <footer className="px-5 py-3 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailDonation(d)}
                          className="px-3.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-xs font-bold text-light-on-surface hover:bg-light-surface"
                        >
                          Details
                        </button>
                        {d.status === 'Listed' || d.status === 'Matched' ? (
                          <button
                            type="button"
                            onClick={() => ngoAcceptDonation(d.id)}
                            className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-xs font-bold hover:bg-light-primary-container"
                          >
                            {d.status === 'Matched' ? 'Accept' : 'Request'}
                          </button>
                        ) : (
                          <span className="font-mono text-xs text-light-secondary font-bold">
                            {d.status}
                          </span>
                        )}
                      </footer>
                    </article>
                  ))}
              </div>
            </section>
          </>
        )}

        {(tab === 'available' || tab === 'recommended') && (
          <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {state.donations
              .filter((d) => ['Listed', 'Matched'].includes(d.status))
              .map((d) => (
                <article
                  key={d.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <ResilientImage
                      src={d.imageUrl}
                      alt={d.foodName}
                      fallbackLabel={d.foodName}
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-5 flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-title text-base font-bold">{d.foodName}</h3>
                        <StatusBadge status={d.status} />
                      </div>
                      <p className="font-body text-xs text-light-on-surface-variant">
                        {d.donorName} · {d.distanceKm} km away · ~{d.estimatedMeals} meals
                      </p>
                      <p className="font-body text-xs text-light-on-surface-variant">
                        {d.packagingNote}
                      </p>
                    </div>
                  </div>
                  <footer className="px-5 py-3 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setDetailDonation(d)}
                      className="px-3.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-xs font-bold"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => ngoAcceptDonation(d.id)}
                      className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-xs font-bold"
                    >
                      Accept Donation
                    </button>
                  </footer>
                </article>
              ))}
          </section>
        )}

        {(tab === 'requests' || tab === 'accepted' || tab === 'coordination' || tab === 'history') && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-x-auto">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h2 className="font-headline text-lg font-bold text-light-on-surface">
                {tab === 'history'
                  ? 'Confirmed Delivery History'
                  : 'Accepted & Incoming Donations'}
              </h2>
            </div>
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                    Donation
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                    Donor
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                    Volunteer
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {(tab === 'history' ? completedHistory : [...awaitingSignoff, ...acceptedForNgo]).map(
                  (d) => (
                    <tr key={d.id}>
                      <td className="px-4 py-3">
                        <div className="font-title text-sm font-bold">{d.foodName}</div>
                        <div className="font-mono text-xs text-light-on-surface-variant">
                          {d.id} · {d.weightKg} kg · ~{d.estimatedMeals} meals
                        </div>
                      </td>
                      <td className="px-4 py-3 font-body text-sm">
                        {d.donorName} ({d.donorLocation})
                      </td>
                      <td className="px-4 py-3 font-body text-sm">
                        {d.volunteerName || 'Awaiting Volunteer'}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={d.status} />
                      </td>
                      <td className="px-4 py-3">
                        {d.status === 'Delivered' && d.currentStepIndex < 6 ? (
                          <button
                            type="button"
                            onClick={() => setConfirmReceiptTarget(d)}
                            className="px-3 py-1.5 rounded bg-success text-on-success font-label text-xs font-bold"
                          >
                            Confirm Receipt
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setDetailDonation(d)}
                            className="font-label text-xs font-bold text-light-primary hover:underline"
                          >
                            View Details
                          </button>
                        )}
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </section>
        )}

        {tab === 'notifications' && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h2 className="font-headline text-lg font-bold">NGO Match &amp; Delivery Alerts</h2>
              <button
                type="button"
                onClick={() => markAllNotificationsRead('ngo')}
                className="font-label text-xs font-bold text-light-primary hover:underline"
              >
                Mark all as read
              </button>
            </div>
            <div className="flex flex-col divide-y divide-light-outline-variant">
              {state.notifications
                .filter((n) => n.role === 'ngo')
                .map((n) => (
                  <div key={n.id} className="py-3 flex items-start justify-between gap-4">
                    <div>
                      <span className="font-title text-sm font-bold">{n.title}</span>
                      <p className="font-body text-sm text-light-on-surface-variant">{n.detail}</p>
                      <span className="font-mono text-xs text-light-on-surface-variant">{n.time}</span>
                    </div>
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className="px-3 py-1 rounded border border-light-outline-variant text-xs font-label font-bold"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                ))}
            </div>
          </section>
        )}

        {tab === 'profile' && (
          <section className="max-w-2xl bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
            <h2 className="font-headline text-lg font-bold">Organisation Profile</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-label text-xs font-bold text-light-on-surface-variant">
                  Registered Name
                </span>
                <p className="font-bold">{state.ngoProfile.name}</p>
              </div>
              <div>
                <span className="font-label text-xs font-bold text-light-on-surface-variant">
                  Verification Status
                </span>
                <p className="text-success font-bold">Admin Verified NGO · Reg #KAR-BLR-014</p>
              </div>
              <div>
                <span className="font-label text-xs font-bold text-light-on-surface-variant">
                  Address
                </span>
                <p>{state.ngoProfile.address}</p>
              </div>
              <div>
                <span className="font-label text-xs font-bold text-light-on-surface-variant">
                  Daily Capacity
                </span>
                <p className="tabular-nums">
                  {openCapacity} / {state.ngoProfile.totalCapacityMeals} meals open
                </p>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Update Capacity Modal */}
      {capacityModalOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-display text-xl font-semibold">Update Receiving Capacity</h3>
              <button
                type="button"
                onClick={() => setCapacityModalOpen(false)}
                className="p-1.5 rounded border border-light-outline-variant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveCapacity} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-bold">Total Daily Meal Capacity</span>
                <input
                  type="number"
                  min={10}
                  value={totalCapInput}
                  onChange={(e) => setTotalCapInput(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-sm tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-bold">Currently Occupied Meals</span>
                <input
                  type="number"
                  min={0}
                  value={usedCapInput}
                  onChange={(e) => setUsedCapInput(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-sm tabular-nums"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCapacityModalOpen(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant text-xs font-label font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-xs font-label font-bold"
                >
                  Save Capacity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Donation Detail Modal */}
      {detailDonation && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
            <ResilientImage
              src={detailDonation.imageUrl}
              alt={detailDonation.foodName}
              className="w-full h-48 object-cover"
            />
            <div className="p-6 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs text-light-secondary">{detailDonation.id}</span>
                  <h3 className="font-display text-2xl font-semibold">{detailDonation.foodName}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailDonation(null)}
                  className="p-1.5 rounded border border-light-outline-variant"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="font-body text-sm text-light-on-surface-variant">
                {detailDonation.donorName} · {detailDonation.donorAddress}
              </p>
              <div className="grid grid-cols-2 gap-2 text-sm bg-light-surface-container-low p-3 rounded">
                <span>Weight: <strong>{detailDonation.weightKg} kg</strong></span>
                <span>Est. Meals: <strong>~{detailDonation.estimatedMeals}</strong></span>
                <span>Prepared: <strong>{detailDonation.prepTime}</strong></span>
                <span>Deadline: <strong>{detailDonation.deadline}</strong></span>
              </div>
              <p className="font-body text-sm">
                <strong>Packaging &amp; Freshness:</strong> {detailDonation.packagingNote}
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDetailDonation(null)}
                  className="px-4 py-2 rounded border border-light-outline-variant text-xs font-label font-bold"
                >
                  Close
                </button>
                {['Listed', 'Matched'].includes(detailDonation.status) && (
                  <button
                    type="button"
                    onClick={() => {
                      ngoAcceptDonation(detailDonation.id);
                      setDetailDonation(null);
                    }}
                    className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-xs font-label font-bold"
                  >
                    Accept Donation
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Receipt Modal */}
      {confirmReceiptTarget && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-display text-xl font-semibold">
                Confirm Receipt · {confirmReceiptTarget.id}
              </h3>
              <button
                type="button"
                onClick={() => setConfirmReceiptTarget(null)}
                className="p-1.5 rounded border border-light-outline-variant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmReceiptSubmit} className="flex flex-col gap-3">
              <p className="font-body text-sm text-light-on-surface-variant">
                Confirm delivery condition and portion count for <strong>{confirmReceiptTarget.foodName}</strong>.
              </p>
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-bold">Handover Condition Note</span>
                <textarea
                  rows={3}
                  value={receiptNote}
                  onChange={(e) => setReceiptNote(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-sm"
                />
              </label>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReceiptTarget(null)}
                  className="px-4 py-2 rounded border border-light-outline-variant text-xs font-label font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-success text-on-success text-xs font-label font-bold"
                >
                  Confirm &amp; Close Audit Trail
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <PortalSwitchModal open={portalModalOpen} onClose={() => setPortalModalOpen(false)} />
    </div>
  );
}
