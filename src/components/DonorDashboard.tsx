import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ClipboardList,
  History,
  Home,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  PlusSquare,
  Settings,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { DonationRecord } from '../types/secondServe';
import { PortalSwitchModal } from './PortalSwitchModal';
import { StatusBadge } from './StatusBadge';

type DonorTab =
  | 'overview'
  | 'create'
  | 'donations'
  | 'history'
  | 'pickup-status'
  | 'notifications'
  | 'profile';

const STEP_LABELS = [
  '1. Received',
  '2. NGO Accepted',
  '3. To Donor',
  '4. Collected',
  '5. To NGO',
  '6. Delivered',
  '7. Confirmed',
];

export function DonorDashboard() {
  const {
    state,
    activeUser,
    logoutToLanding,
    createDonation,
    updateDonation,
    cancelDonation,
    markNotificationRead,
    markAllNotificationsRead,
    showToast,
  } = usePlatform();

  const [tab, setTab] = useState<DonorTab>('overview');
  const [statusFilter, setStatusFilter] = useState<string>('All Statuses');
  const [portalModalOpen, setPortalModalOpen] = useState(false);

  // Selected donation for Track / Edit / Receipt modal
  const [trackingDonation, setTrackingDonation] = useState<DonationRecord | null>(null);
  const [editingDonation, setEditingDonation] = useState<DonationRecord | null>(null);
  const [receiptDonation, setReceiptDonation] = useState<DonationRecord | null>(null);

  // Quick Create Form state
  const [foodName, setFoodName] = useState('');
  const [category, setCategory] = useState<DonationRecord['category']>('Cooked Meal (Veg)');
  const [portions, setPortions] = useState('40');
  const [weightKg, setWeightKg] = useState('15');
  const [prepTime, setPrepTime] = useState('Today, 18:00');
  const [deadline, setDeadline] = useState('Today, 22:00');
  const [packagingNote, setPackagingNote] = useState('');
  const [formError, setFormError] = useState('');

  // Edit form state
  const [editDeadline, setEditDeadline] = useState('');
  const [editPortions, setEditPortions] = useState('');
  const [editNote, setEditNote] = useState('');

  const donorName = activeUser?.role === 'donor' ? activeUser.organisation : 'Udupi Sagar Kitchen';
  const donorLocation = activeUser?.role === 'donor' ? activeUser.location : 'RR Nagar';
  const donorInitials = activeUser?.role === 'donor' ? activeUser.initials : 'US';

  const donorDonations = state.donations.filter(
    (d) => d.donorName === 'Udupi Sagar Kitchen' || d.donorName === donorName,
  );

  const unreadNotifications = state.notifications.filter((n) => n.role === 'donor' && !n.read);

  // Derived KPI metrics anchored to seed baseline
  const activeList = donorDonations.filter((d) =>
    ['Under Review', 'Listed', 'Matched', 'Pickup Assigned', 'Collected', 'In Transit', 'Flagged'].includes(d.status),
  );
  const pendingRequests = donorDonations.filter((d) =>
    ['Under Review', 'Listed', 'Matched'].includes(d.status),
  );
  const completedList = donorDonations.filter((d) => d.status === 'Delivered');

  const totalPostedCount = 21 + donorDonations.length;
  const totalCompletedCount = 18 + completedList.length;
  const totalMealsEst = 830 + completedList.reduce((acc, d) => acc + d.estimatedMeals, 0);

  const filteredDonations = donorDonations.filter((d) => {
    if (statusFilter === 'All Statuses') return true;
    return d.status === statusFilter;
  });

  const activeAssigned =
    donorDonations.find((d) => ['Pickup Assigned', 'Collected', 'In Transit'].includes(d.status)) ||
    donorDonations[0];

  const handleQuickCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName.trim() || !packagingNote.trim()) {
      setFormError('Food name and packaging/freshness declaration are required before listing.');
      return;
    }
    const mealCount = Math.max(5, parseInt(portions, 10) || 40);
    const kg = Math.max(2, parseInt(weightKg, 10) || Math.round(mealCount * 0.38));

    createDonation({
      foodName: foodName.trim(),
      category,
      estimatedMeals: mealCount,
      weightKg: kg,
      prepTime: prepTime.trim() || 'Today, 18:00',
      deadline: deadline.trim() || 'Today, 22:00',
      packagingNote: packagingNote.trim(),
      donorName,
      donorLocation,
    });

    setFoodName('');
    setPackagingNote('');
    setFormError('');
    if (tab === 'create') setTab('overview');
  };

  const openEditModal = (d: DonationRecord) => {
    setEditingDonation(d);
    setEditDeadline(d.deadline);
    setEditPortions(String(d.estimatedMeals));
    setEditNote(d.packagingNote);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDonation) return;
    updateDonation(editingDonation.id, {
      deadline: editDeadline,
      estimatedMeals: Math.max(5, parseInt(editPortions, 10) || editingDonation.estimatedMeals),
      packagingNote: editNote,
    });
    setEditingDonation(null);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface-container-low text-light-on-surface">
      {/* Donor Sidebar Navigation */}
      <aside className="w-full lg:w-64 shrink-0 bg-light-surface border-b lg:border-b-0 lg:border-r border-light-outline-variant flex flex-col justify-between lg:min-h-screen">
        <div className="p-6 flex flex-col gap-6">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <Store className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="font-display text-lg font-bold text-light-on-surface leading-none">
                SecondServe
              </span>
              <span className="font-label text-[11px] font-bold text-light-secondary">
                Donor Portal
              </span>
            </div>
          </div>

          <nav aria-label="Donor Navigation" className="flex flex-col gap-1">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'create', label: 'Create Donation', icon: PlusSquare },
              { id: 'donations', label: 'My Donations', icon: ClipboardList },
              { id: 'history', label: 'Donation History', icon: History },
              { id: 'pickup-status', label: 'Pickup Status', icon: Truck },
              {
                id: 'notifications',
                label: 'Notifications',
                icon: Bell,
                badge: unreadNotifications.length,
              },
              { id: 'profile', label: 'Profile and Settings', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as DonorTab)}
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
                          : 'bg-light-primary text-light-on-primary'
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
              <Store className="w-3.5 h-3.5" aria-hidden="true" />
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
          <div className="w-9 h-9 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-label text-xs font-bold shrink-0">
            {donorInitials}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-xs font-bold text-light-on-surface truncate">
              {donorName}
            </span>
            <span className="font-body text-xs text-light-on-surface-variant truncate">
              Verified Donor · {donorLocation}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-6 lg:p-8 flex flex-col gap-6 max-w-7xl">
        {/* Top Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
          <div>
            <h1 className="font-display text-[28px] leading-tight font-semibold text-light-on-surface">
              {tab === 'overview' && 'Donor Overview'}
              {tab === 'create' && 'Create Surplus Donation'}
              {tab === 'donations' && 'My Surplus Donations'}
              {tab === 'history' && 'Completed Donation History'}
              {tab === 'pickup-status' && 'Live Pickup & Handover Status'}
              {tab === 'notifications' && 'Donor Notifications'}
              {tab === 'profile' && 'Kitchen Profile & Settings'}
            </h1>
            <p className="font-body text-sm text-light-on-surface-variant">
              Manage surplus food listings, safety declarations, and scheduled pickups.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTab('create')}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors font-label text-sm font-bold whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>Create Donation</span>
            </button>
          </div>
        </header>

        {tab === 'overview' && (
          <>
            {/* 5 Donor KPI Cards */}
            <section aria-label="Donor Summary Metrics" className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Total Donations Posted
                </span>
                <span className="font-display text-[28px] font-semibold text-light-on-surface tabular-nums">
                  {totalPostedCount}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Meals Redistributed (Est.)
                </span>
                <span className="font-display text-[28px] font-semibold text-light-primary tabular-nums">
                  ~{totalMealsEst}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Active Donations
                </span>
                <span className="font-display text-[28px] font-semibold text-light-on-surface tabular-nums">
                  {activeList.length}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Pending Pickup Requests
                </span>
                <span className="font-display text-[28px] font-semibold text-warning tabular-nums">
                  {pendingRequests.length}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Completed Donations
                </span>
                <span className="font-display text-[28px] font-semibold text-success tabular-nums">
                  {totalCompletedCount}
                </span>
              </article>
            </section>

            {/* Split Operational Workspace: Active Donations Table + Quick Create Form */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Left 7 cols */}
              <section className="xl:col-span-7 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-headline text-lg font-bold text-light-on-surface">
                    Active &amp; Recent Donations
                  </h2>
                  <div className="flex items-center gap-2">
                    <label htmlFor="donor-status-filter" className="font-body text-xs text-light-on-surface-variant">
                      Filter:
                    </label>
                    <select
                      id="donor-status-filter"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-body text-xs text-light-on-surface"
                    >
                      <option value="All Statuses">All Statuses</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Listed">Listed</option>
                      <option value="Matched">Matched</option>
                      <option value="Pickup Assigned">Pickup Assigned</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                      <tr>
                        <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                          Food Item
                        </th>
                        <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                          Est. Portions
                        </th>
                        <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                          Deadline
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
                      {filteredDonations.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-8 text-center font-body text-sm text-light-on-surface-variant">
                            No donations match the selected status filter.
                          </td>
                        </tr>
                      ) : (
                        filteredDonations.map((d) => (
                          <tr key={d.id} className="hover:bg-light-surface-container-low/50">
                            <td className="px-4 py-3.5">
                              <div className="flex flex-col">
                                <span className="font-title text-sm font-bold text-light-on-surface">
                                  {d.foodName}
                                </span>
                                <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                                  {d.id} · {d.weightKg} kg
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 font-body text-sm tabular-nums whitespace-nowrap">
                              ~{d.estimatedMeals} meals
                            </td>
                            <td className="px-4 py-3.5 font-mono text-xs tabular-nums whitespace-nowrap text-light-on-surface-variant">
                              {d.deadline}
                            </td>
                            <td className="px-4 py-3.5">
                              <StatusBadge status={d.status} />
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-3">
                                {(d.status === 'Pickup Assigned' ||
                                  d.status === 'Collected' ||
                                  d.status === 'In Transit' ||
                                  d.status === 'Matched') && (
                                  <button
                                    type="button"
                                    onClick={() => setTrackingDonation(d)}
                                    className="font-label text-xs font-bold text-light-primary hover:underline"
                                  >
                                    Track
                                  </button>
                                )}
                                {(d.status === 'Under Review' ||
                                  d.status === 'Listed' ||
                                  d.status === 'Flagged') && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => openEditModal(d)}
                                      className="font-label text-xs font-bold text-light-primary hover:underline"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => cancelDonation(d.id)}
                                      className="font-label text-xs font-bold text-light-error hover:underline"
                                    >
                                      Cancel
                                    </button>
                                  </>
                                )}
                                {d.status === 'Delivered' && (
                                  <button
                                    type="button"
                                    onClick={() => setReceiptDonation(d)}
                                    className="font-label text-xs font-bold text-light-on-surface-variant hover:underline"
                                  >
                                    Receipt
                                  </button>
                                )}
                                {d.status === 'Cancelled' && (
                                  <span className="font-body text-xs text-light-on-surface-variant">—</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pickup Status Card */}
                {activeAssigned && (
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-title text-base font-bold text-light-on-surface">
                        Assigned Pickup: {activeAssigned.id}
                      </h3>
                      <span className="font-mono text-xs text-light-secondary">
                        Volunteer: {activeAssigned.volunteerName || 'Awaiting Volunteer'}
                      </span>
                    </div>
                    <p className="font-body text-sm text-light-on-surface-variant">
                      {activeAssigned.matchedNgoName ? (
                        <>
                          Matched with{' '}
                          <strong className="text-light-on-surface">
                            {activeAssigned.matchedNgoName}
                          </strong>{' '}
                          ({activeAssigned.distanceKm} km away). Scheduled collection at{' '}
                          <span className="font-mono">{activeAssigned.scheduledPickup || '20:30'}</span>.
                        </>
                      ) : (
                        <>
                          Currently in <strong className="text-light-on-surface">{activeAssigned.status}</strong> stage. Safety checks &amp; NGO matching update in real time.
                        </>
                      )}
                    </p>
                  </div>
                )}
              </section>

              {/* Right 5 cols: Quick Create Donation Form */}
              <section className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
                <div className="border-b border-light-outline-variant pb-3">
                  <h2 className="font-headline text-lg font-bold text-light-on-surface">
                    Quick Create Donation
                  </h2>
                  <p className="font-body text-xs text-light-on-surface-variant">
                    All food safety fields are required before listing.
                  </p>
                </div>

                <form onSubmit={handleQuickCreateSubmit} className="flex flex-col gap-4">
                  {formError && (
                    <div className="p-2.5 rounded bg-light-error-container text-light-on-error-container text-xs font-body">
                      {formError}
                    </div>
                  )}

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs font-bold text-light-on-surface">Food name</span>
                    <input
                      type="text"
                      value={foodName}
                      onChange={(e) => setFoodName(e.target.value)}
                      placeholder="e.g., Curd Rice & Pickle"
                      className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-xs font-bold text-light-on-surface">Category</span>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as DonationRecord['category'])}
                        className="rounded border border-light-outline-variant bg-light-surface px-2.5 py-2 font-body text-sm"
                      >
                        <option>Cooked Meal (Veg)</option>
                        <option>Cooked Meal (Non-Veg)</option>
                        <option>Bakery &amp; Bread</option>
                        <option>Packaged Dry Goods</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-xs font-bold text-light-on-surface">
                        Est. meal portions
                      </span>
                      <input
                        type="number"
                        min={5}
                        value={portions}
                        onChange={(e) => setPortions(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm tabular-nums"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-xs font-bold text-light-on-surface">
                        Weight (kg)
                      </span>
                      <input
                        type="number"
                        min={1}
                        value={weightKg}
                        onChange={(e) => setWeightKg(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm tabular-nums"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-xs font-bold text-light-on-surface">
                        Prep time
                      </span>
                      <input
                        type="text"
                        value={prepTime}
                        onChange={(e) => setPrepTime(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm tabular-nums"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-xs font-bold text-light-on-surface">
                        Deadline
                      </span>
                      <input
                        type="text"
                        value={deadline}
                        onChange={(e) => setDeadline(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm tabular-nums"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-xs font-bold text-light-on-surface">
                      Packaging &amp; freshness declaration
                    </span>
                    <input
                      type="text"
                      value={packagingNote}
                      onChange={(e) => setPackagingNote(e.target.value)}
                      placeholder="Sealed steel containers, kept hot at 65°C"
                      className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm"
                    />
                  </label>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded bg-light-primary text-light-on-primary font-label text-sm font-bold hover:bg-light-primary-container transition-colors"
                  >
                    Submit Donation for Safety Check
                  </button>
                </form>
              </section>
            </div>
          </>
        )}

        {tab === 'create' && (
          <section className="max-w-2xl bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
            <h2 className="font-headline text-lg font-bold text-light-on-surface">
              Detailed Surplus Food Declaration
            </h2>
            <form onSubmit={handleQuickCreateSubmit} className="flex flex-col gap-4">
              {formError && (
                <div className="p-2.5 rounded bg-light-error-container text-light-on-error-container text-xs font-body">
                  {formError}
                </div>
              )}
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-bold text-light-on-surface">Food name</span>
                <input
                  type="text"
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  placeholder="e.g., Bisibelebath & Boondi"
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-bold text-light-on-surface">Category</span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as DonationRecord['category'])}
                    className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm"
                  >
                    <option>Cooked Meal (Veg)</option>
                    <option>Cooked Meal (Non-Veg)</option>
                    <option>Bakery &amp; Bread</option>
                    <option>Packaged Dry Goods</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-bold text-light-on-surface">Est. portions</span>
                  <input
                    type="number"
                    min={5}
                    value={portions}
                    onChange={(e) => setPortions(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-bold text-light-on-surface">Weight (kg)</span>
                  <input
                    type="number"
                    min={1}
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm tabular-nums"
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-bold text-light-on-surface">Preparation time</span>
                  <input
                    type="text"
                    value={prepTime}
                    onChange={(e) => setPrepTime(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-bold text-light-on-surface">Collection deadline</span>
                  <input
                    type="text"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-bold text-light-on-surface">
                  Packaging, container count &amp; holding temperature
                </span>
                <textarea
                  rows={3}
                  value={packagingNote}
                  onChange={(e) => setPackagingNote(e.target.value)}
                  placeholder="2 sealed stainless steel containers, kept hot at 65°C, allergen-free vegetarian prep"
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm"
                />
              </label>
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setTab('overview')}
                  className="px-4 py-2 rounded border border-light-outline-variant font-label text-sm font-bold text-light-on-surface"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-sm font-bold hover:bg-light-primary-container"
                >
                  Submit Donation for Safety Check
                </button>
              </div>
            </form>
          </section>
        )}

        {(tab === 'donations' || tab === 'history') && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-x-auto">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h2 className="font-headline text-lg font-bold text-light-on-surface">
                {tab === 'history' ? 'Delivered & Archived Donations' : 'All Kitchen Surplus Listings'}
              </h2>
              <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                {(tab === 'history' ? completedList : donorDonations).length} records
              </span>
            </div>
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                    ID &amp; Item
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                    Volume
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                    Matched NGO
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
                {(tab === 'history' ? completedList : donorDonations).map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-3">
                      <div className="font-title text-sm font-bold">{d.foodName}</div>
                      <div className="font-mono text-xs text-light-on-surface-variant">{d.id}</div>
                    </td>
                    <td className="px-4 py-3 font-body text-sm">{d.category}</td>
                    <td className="px-4 py-3 font-body text-sm tabular-nums">
                      {d.weightKg} kg · ~{d.estimatedMeals} meals
                    </td>
                    <td className="px-4 py-3 font-body text-sm">
                      {d.matchedNgoName || 'Pending Match'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={d.status} />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() =>
                          d.status === 'Delivered' ? setReceiptDonation(d) : setTrackingDonation(d)
                        }
                        className="font-label text-xs font-bold text-light-primary hover:underline"
                      >
                        {d.status === 'Delivered' ? 'View Receipt' : 'Track'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {tab === 'pickup-status' && (
          <section className="flex flex-col gap-4">
            {donorDonations
              .filter((d) => d.status !== 'Cancelled')
              .map((d) => (
                <div
                  key={d.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-light-outline-variant pb-3">
                    <div>
                      <span className="font-mono text-xs text-light-secondary">
                        {d.id} {d.assignmentId ? `· ${d.assignmentId}` : ''}
                      </span>
                      <h3 className="font-headline text-base font-bold text-light-on-surface">
                        {d.foodName} ({d.weightKg} kg · ~{d.estimatedMeals} meals)
                      </h3>
                    </div>
                    <StatusBadge status={d.status} />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                    {STEP_LABELS.map((label, idx) => {
                      const done = idx < d.currentStepIndex || (d.status === 'Delivered' && idx <= d.currentStepIndex);
                      const active = idx === d.currentStepIndex && d.status !== 'Delivered';
                      return (
                        <div
                          key={label}
                          className={`p-2.5 rounded text-xs flex flex-col gap-1 ${
                            done
                              ? 'bg-success-container text-on-success-container'
                              : active
                                ? 'bg-light-primary text-light-on-primary'
                                : 'bg-light-surface-container text-light-on-surface-variant'
                          }`}
                        >
                          <span className="font-label font-bold">{label}</span>
                          <span className="font-mono text-[11px]">
                            {done ? 'Completed' : active ? 'In Progress' : 'Pending'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
          </section>
        )}

        {tab === 'notifications' && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h2 className="font-headline text-lg font-bold text-light-on-surface">
                Activity Alerts
              </h2>
              <button
                type="button"
                onClick={() => markAllNotificationsRead('donor')}
                className="font-label text-xs font-bold text-light-primary hover:underline"
              >
                Mark all as read
              </button>
            </div>
            <div className="flex flex-col divide-y divide-light-outline-variant">
              {state.notifications
                .filter((n) => n.role === 'donor')
                .map((n) => (
                  <div key={n.id} className="py-3 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-title text-sm font-bold text-light-on-surface">
                          {n.title}
                        </span>
                        {!n.read && (
                          <span className="font-label text-[11px] font-bold text-light-primary">
                            New
                          </span>
                        )}
                      </div>
                      <p className="font-body text-sm text-light-on-surface-variant">{n.detail}</p>
                      <span className="font-mono text-xs text-light-on-surface-variant">{n.time}</span>
                    </div>
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className="px-3 py-1 rounded border border-light-outline-variant text-xs font-label font-bold text-light-on-surface"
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
            <h2 className="font-headline text-lg font-bold text-light-on-surface">
              Verified Donor Account
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-label text-xs font-bold text-light-on-surface-variant">
                  Organisation
                </span>
                <p className="font-body font-bold text-light-on-surface">{donorName}</p>
              </div>
              <div>
                <span className="font-label text-xs font-bold text-light-on-surface-variant">
                  Service Zone
                </span>
                <p className="font-body text-light-on-surface">{donorLocation}, Bengaluru</p>
              </div>
              <div>
                <span className="font-label text-xs font-bold text-light-on-surface-variant">
                  FSSAI Verification
                </span>
                <p className="font-mono text-xs text-success font-bold">
                  FSSAI #11223344000481 · Verified
                </p>
              </div>
              <div>
                <span className="font-label text-xs font-bold text-light-on-surface-variant">
                  Default Pickup Address
                </span>
                <p className="font-body text-light-on-surface">
                  14th Cross, BEML Layout, RR Nagar, Bengaluru 560098
                </p>
              </div>
            </div>
            <div className="pt-4 border-t border-light-outline-variant flex items-center gap-3">
              <button
                type="button"
                onClick={() => showToast('Donor profile preferences saved')}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-xs font-bold"
              >
                Save Preferences
              </button>
              <button
                type="button"
                onClick={logoutToLanding}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant font-label text-xs font-bold text-light-on-surface"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Track Pickup Modal */}
      {trackingDonation && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <div>
                <span className="font-mono text-xs text-light-secondary">{trackingDonation.id}</span>
                <h3 className="font-display text-xl font-semibold text-light-on-surface">
                  {trackingDonation.foodName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTrackingDonation(null)}
                className="p-1.5 rounded border border-light-outline-variant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded bg-light-surface-container-low">
                <span className="font-label text-xs font-bold text-light-on-surface-variant">
                  Recipient NGO
                </span>
                <p className="font-bold text-light-on-surface">
                  {trackingDonation.matchedNgoName || 'Awaiting NGO Match'}
                </p>
              </div>
              <div className="p-3 rounded bg-light-surface-container-low">
                <span className="font-label text-xs font-bold text-light-on-surface-variant">
                  Volunteer Rider
                </span>
                <p className="font-bold text-light-on-surface">
                  {trackingDonation.volunteerName || 'Pending Assignment'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {STEP_LABELS.map((label, idx) => {
                const done = idx < trackingDonation.currentStepIndex || trackingDonation.status === 'Delivered';
                const active = idx === trackingDonation.currentStepIndex && trackingDonation.status !== 'Delivered';
                return (
                  <div
                    key={label}
                    className={`p-2 rounded text-xs ${
                      done
                        ? 'bg-success-container text-on-success-container'
                        : active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    <div className="font-label font-bold">{label}</div>
                    <div className="font-mono text-[11px]">
                      {done ? 'Done' : active ? 'Active' : 'Pending'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Edit Donation Modal */}
      {editingDonation && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 className="font-display text-xl font-semibold text-light-on-surface">
                Edit {editingDonation.id}
              </h3>
              <button
                type="button"
                onClick={() => setEditingDonation(null)}
                className="p-1.5 rounded border border-light-outline-variant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-bold">Est. meal portions</span>
                <input
                  type="number"
                  value={editPortions}
                  onChange={(e) => setEditPortions(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-sm tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-bold">Collection deadline</span>
                <input
                  type="text"
                  value={editDeadline}
                  onChange={(e) => setEditDeadline(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-bold">Packaging &amp; storage note</span>
                <textarea
                  rows={2}
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-sm"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingDonation(null)}
                  className="px-4 py-2 rounded border border-light-outline-variant text-xs font-label font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-xs font-label font-bold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Handover Receipt Modal */}
      {receiptDonation && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-success" />
                <h3 className="font-display text-xl font-semibold text-light-on-surface">
                  Handover Receipt · {receiptDonation.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReceiptDonation(null)}
                className="p-1.5 rounded border border-light-outline-variant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-col gap-2 text-sm">
              <p>
                <strong>Food Item:</strong> {receiptDonation.foodName} ({receiptDonation.weightKg} kg)
              </p>
              <p>
                <strong>Estimated Portions:</strong> ~{receiptDonation.estimatedMeals} meals
              </p>
              <p>
                <strong>Recipient NGO:</strong> {receiptDonation.matchedNgoName}
              </p>
              <p>
                <strong>Volunteer:</strong> {receiptDonation.volunteerName}
              </p>
              <p className="p-3 rounded bg-success-container text-on-success-container text-xs">
                {receiptDonation.receiptNote || 'Receipt confirmed in clean sealed containers.'}
              </p>
            </div>
          </div>
        </div>
      )}

      <PortalSwitchModal open={portalModalOpen} onClose={() => setPortalModalOpen(false)} />
    </div>
  );
}
