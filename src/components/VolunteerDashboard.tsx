import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Bike,
  CheckCircle2,
  ClipboardList,
  Home,
  LayoutDashboard,
  Package,
  Truck,
  User,
  X,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { DonationRecord } from '../types/secondServe';
import { PortalSwitchModal } from './PortalSwitchModal';
import { StatusBadge } from './StatusBadge';

type VolunteerTab =
  | 'overview'
  | 'assignments'
  | 'my-pickups'
  | 'active'
  | 'completed'
  | 'notifications'
  | 'profile';

const TIMELINE_STEPS: { key: keyof DonationRecord['stepTimestamps']; label: string; fallback: string }[] = [
  { key: 'received', label: '1. Received', fallback: 'Logged' },
  { key: 'accepted', label: '2. Accepted', fallback: 'Locked' },
  { key: 'to_donor', label: '3. To Donor', fallback: 'Pending' },
  { key: 'collected', label: '4. Collected', fallback: 'Pending' },
  { key: 'to_ngo', label: '5. To NGO', fallback: 'Pending' },
  { key: 'delivered', label: '6. Delivered', fallback: 'Pending' },
  { key: 'confirmed', label: '7. Confirmed', fallback: 'NGO Sign-off' },
];

export function VolunteerDashboard() {
  const {
    state,
    logoutToLanding,
    volunteerAcceptAssignment,
    volunteerDeclineAssignment,
    volunteerAdvanceStep,
    volunteerReportIssue,
    toggleVolunteerAvailability,
    markNotificationRead,
    markAllNotificationsRead,
  } = usePlatform();

  const [tab, setTab] = useState<VolunteerTab>('overview');
  const [portalModalOpen, setPortalModalOpen] = useState(false);
  const [issueTarget, setIssueTarget] = useState<DonationRecord | null>(null);
  const [issueText, setIssueText] = useState('');

  const activeMissions = state.donations.filter(
    (d) =>
      d.volunteerName === 'Karthik Rao' &&
      ['Pickup Assigned', 'Collected', 'In Transit'].includes(d.status),
  );

  const primaryMission = activeMissions[0] || state.donations.find((d) => d.id === 'DON-2051');

  const availableAssignments = state.donations.filter(
    (d) => d.status === 'Matched' || (d.status === 'Listed' && d.id !== 'DON-2051'),
  );

  const completedTasks = state.donations.filter(
    (d) => d.volunteerName === 'Karthik Rao' && d.status === 'Delivered',
  );

  const unreadAlerts = state.notifications.filter((n) => n.role === 'volunteer' && !n.read);

  const getStepActionLabel = (stepIndex: number, status: DonationRecord['status']) => {
    if (status === 'Delivered') return 'Awaiting NGO Sign-off';
    if (stepIndex <= 2) return 'Confirm Collection';
    if (stepIndex === 3) return 'Depart to NGO';
    if (stepIndex === 4) return 'Confirm Delivery';
    return 'Completed';
  };

  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueTarget || !issueText.trim()) return;
    volunteerReportIssue(issueTarget.id, issueText.trim());
    setIssueText('');
    setIssueTarget(null);
  };

  const renderMissionCard = (mission: DonationRecord) => {
    const canAdvance = mission.status !== 'Delivered' && mission.currentStepIndex < 5;
    return (
      <section
        key={mission.id}
        aria-label="Active Delivery Timeline"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-5"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
          <div>
            <span className="font-mono text-xs text-light-secondary">
              ASSIGNMENT {mission.assignmentId || 'ASG-904'} · {mission.id}
            </span>
            <h2 className="font-headline text-xl font-bold text-light-on-surface">
              {mission.foodName} ({mission.weightKg} kg · ~{mission.estimatedMeals} meals)
            </h2>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIssueTarget(mission)}
              className="px-4 py-2 rounded border border-light-outline-variant text-light-on-surface font-label text-xs font-bold hover:bg-light-surface-container-low whitespace-nowrap"
            >
              Report Issue
            </button>
            <button
              type="button"
              disabled={!canAdvance}
              onClick={() => volunteerAdvanceStep(mission.id)}
              className={`px-5 py-2 rounded font-label text-xs font-bold whitespace-nowrap transition-colors ${
                canAdvance
                  ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                  : 'bg-success-container text-on-success-container cursor-default'
              }`}
            >
              {getStepActionLabel(mission.currentStepIndex, mission.status)}
            </button>
          </div>
        </div>

        {/* 7-Step Delivery Lifecycle Timeline */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {TIMELINE_STEPS.map((step, idx) => {
            const ts = mission.stepTimestamps[step.key];
            const isCompleted =
              idx < mission.currentStepIndex ||
              (mission.status === 'Delivered' && idx <= mission.currentStepIndex);
            const isCurrent = idx === mission.currentStepIndex && mission.status !== 'Delivered';

            return (
              <div
                key={step.key}
                className={`p-2.5 rounded flex flex-col gap-1 ${
                  isCompleted
                    ? 'bg-success-container text-on-success-container'
                    : isCurrent
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container text-light-on-surface-variant'
                }`}
              >
                <span className="font-label text-[11px] font-bold">{step.label}</span>
                <span className="font-mono text-xs tabular-nums">
                  {ts || (isCurrent ? 'In Progress' : step.fallback)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Pickup & Dropoff Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
            <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
              Pickup From (Donor)
            </span>
            <span className="font-title text-sm font-bold text-light-on-surface">
              {mission.donorName}
            </span>
            <span className="font-body text-xs text-light-on-surface-variant">
              {mission.donorAddress}
            </span>
            <span className="font-mono text-xs text-light-primary">
              Scheduled: {mission.scheduledPickup || '20:30'}
            </span>
          </div>
          <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
            <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
              Deliver To (Verified NGO)
            </span>
            <span className="font-title text-sm font-bold text-light-on-surface">
              {mission.matchedNgoName || 'Bengaluru Care Trust'}
            </span>
            <span className="font-body text-xs text-light-on-surface-variant">
              {mission.matchedNgoAddress || '3rd Main, Ideal Homes Township, RR Nagar'} ({mission.distanceKm} km)
            </span>
            <span className="font-mono text-xs text-warning">Deadline: {mission.deadline}</span>
          </div>
          <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
            <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
              Handling Instructions
            </span>
            <span className="font-body text-xs leading-relaxed text-light-on-surface">
              {mission.packagingNote}
            </span>
          </div>
        </div>
      </section>
    );
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface-container-low text-light-on-surface">
      {/* Volunteer Sidebar Navigation */}
      <aside className="w-full lg:w-64 shrink-0 bg-light-surface border-b lg:border-b-0 lg:border-r border-light-outline-variant flex flex-col justify-between lg:min-h-screen">
        <div className="p-6 flex flex-col gap-6">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
              <Bike className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="font-display text-lg font-bold text-light-on-surface leading-none">
                SecondServe
              </span>
              <span className="font-label text-[11px] font-bold text-light-secondary">
                Volunteer Dispatch
              </span>
            </div>
          </div>

          <nav aria-label="Volunteer Navigation" className="flex flex-col gap-1">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              {
                id: 'assignments',
                label: 'Available Assignments',
                icon: ClipboardList,
                badge: availableAssignments.length,
              },
              { id: 'my-pickups', label: 'My Pickups', icon: Package },
              { id: 'active', label: 'Active Deliveries', icon: Truck },
              { id: 'completed', label: 'Completed Tasks', icon: CheckCircle2 },
              {
                id: 'notifications',
                label: 'Notifications',
                icon: Bell,
                badge: unreadAlerts.length,
              },
              { id: 'profile', label: 'Profile', icon: User },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as VolunteerTab)}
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
                          : 'bg-warning-container text-on-warning-container'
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
              <Truck className="w-3.5 h-3.5" aria-hidden="true" />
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
            KR
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-xs font-bold text-light-on-surface truncate">
              Karthik Rao
            </span>
            <span className="font-body text-xs text-light-on-surface-variant truncate">
              Volunteer · 2-Wheeler
            </span>
          </div>
        </div>
      </aside>

      {/* Main Volunteer Dispatch Workspace */}
      <main className="flex-1 p-6 lg:p-8 flex flex-col gap-6 max-w-7xl">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
          <div>
            <h1 className="font-display text-[28px] leading-tight font-semibold text-light-on-surface">
              Volunteer Dispatch
            </h1>
            <p className="font-body text-sm text-light-on-surface-variant">
              Confirm pickup milestones manually at each handover. No background GPS tracking is active.
            </p>
          </div>
          <button
            type="button"
            onClick={toggleVolunteerAvailability}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded font-label text-xs font-bold self-start transition-colors whitespace-nowrap ${
              state.volunteerAvailable
                ? 'bg-success-container text-on-success-container'
                : 'bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {state.volunteerAvailable ? 'Available for Pickups' : 'Paused for Pickups'}
            </span>
          </button>
        </header>

        {tab === 'overview' && (
          <>
            {/* 5 Volunteer KPI Cards */}
            <section aria-label="Volunteer Summary Metrics" className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Assigned Pickups
                </span>
                <span className="font-display text-[28px] font-semibold text-light-on-surface tabular-nums">
                  {activeMissions.length}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Pending Tasks
                </span>
                <span className="font-display text-[28px] font-semibold text-warning tabular-nums">
                  {availableAssignments.length}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Active Deliveries
                </span>
                <span className="font-display text-[28px] font-semibold text-light-primary tabular-nums">
                  {activeMissions.length}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Completed Deliveries
                </span>
                <span className="font-display text-[28px] font-semibold text-success tabular-nums">
                  {13 + completedTasks.length}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Est. Meals Delivered
                </span>
                <span className="font-display text-[28px] font-semibold text-light-on-surface tabular-nums">
                  ~{460 + completedTasks.reduce((s, d) => s + d.estimatedMeals, 0)}
                </span>
              </article>
            </section>

            {/* Primary Active Delivery Mission */}
            {primaryMission && renderMissionCard(primaryMission)}

            {/* Available Pickup Assignments */}
            <section className="flex flex-col gap-4">
              <h2 className="font-headline text-lg font-bold text-light-on-surface">
                Available Pickup Assignments
              </h2>
              {availableAssignments.length === 0 ? (
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 text-sm text-light-on-surface-variant">
                  All currently matched donations have assigned volunteers. Check back shortly.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {availableAssignments.map((a) => (
                    <article
                      key={a.id}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-4"
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-title text-base font-bold text-light-on-surface">
                            {a.foodName} ({a.weightKg} kg)
                          </span>
                          <span className="font-mono text-xs text-light-secondary whitespace-nowrap">
                            {a.distanceKm} km route
                          </span>
                        </div>
                        <p className="font-body text-xs text-light-on-surface-variant">
                          {a.donorName} → {a.matchedNgoName || 'Verified NGO Pool'}
                        </p>
                        <p className="font-body text-xs text-light-on-surface-variant">
                          Pickup window: {a.scheduledPickup || a.deadline}
                        </p>
                      </div>
                      <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
                        <button
                          type="button"
                          onClick={() => volunteerDeclineAssignment(a.id)}
                          className="px-4 py-1.5 rounded border border-light-outline-variant font-label text-xs font-bold text-light-on-surface hover:bg-light-surface-container-low"
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => volunteerAcceptAssignment(a.id)}
                          className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-xs font-bold hover:bg-light-primary-container"
                        >
                          Accept Assignment
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {tab === 'assignments' && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableAssignments.length === 0 ? (
              <div className="col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 text-center text-sm text-light-on-surface-variant">
                No unassigned pickup tasks available right now.
              </div>
            ) : (
              availableAssignments.map((a) => (
                <article
                  key={a.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-light-secondary">{a.id}</span>
                      <StatusBadge status={a.status} />
                    </div>
                    <h3 className="font-title text-base font-bold mt-1">
                      {a.foodName} · {a.weightKg} kg
                    </h3>
                    <p className="font-body text-sm text-light-on-surface-variant mt-1">
                      {a.donorName} ({a.donorLocation}) → {a.matchedNgoName || 'Bengaluru Care Trust'}
                    </p>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => volunteerAcceptAssignment(a.id)}
                      className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-xs font-bold"
                    >
                      Accept Assignment
                    </button>
                  </div>
                </article>
              ))
            )}
          </section>
        )}

        {(tab === 'my-pickups' || tab === 'active') && (
          <section className="flex flex-col gap-6">
            {activeMissions.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 text-center text-sm text-light-on-surface-variant">
                You have no active deliveries. Accept an assignment from Available Assignments to begin.
              </div>
            ) : (
              activeMissions.map((m) => renderMissionCard(m))
            )}
          </section>
        )}

        {tab === 'completed' && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-x-auto">
            <div className="px-6 py-4 border-b border-light-outline-variant">
              <h2 className="font-headline text-lg font-bold">Completed Delivery Tasks</h2>
            </div>
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                    Assignment
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                    Route
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                    Meals
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {completedTasks.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-3">
                      <div className="font-title text-sm font-bold">{d.foodName}</div>
                      <div className="font-mono text-xs text-light-on-surface-variant">{d.id}</div>
                    </td>
                    <td className="px-4 py-3 font-body text-sm">
                      {d.donorName} → {d.matchedNgoName}
                    </td>
                    <td className="px-4 py-3 font-body text-sm tabular-nums">
                      ~{d.estimatedMeals} meals
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={d.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {tab === 'notifications' && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h2 className="font-headline text-lg font-bold">Dispatch Notifications</h2>
              <button
                type="button"
                onClick={() => markAllNotificationsRead('volunteer')}
                className="font-label text-xs font-bold text-light-primary hover:underline"
              >
                Mark all as read
              </button>
            </div>
            <div className="flex flex-col divide-y divide-light-outline-variant">
              {state.notifications
                .filter((n) => n.role === 'volunteer')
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
          <section className="max-w-xl bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
            <h2 className="font-headline text-lg font-bold">Volunteer Profile</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-label text-xs font-bold text-light-on-surface-variant">Name</span>
                <p className="font-bold">Karthik Rao</p>
              </div>
              <div>
                <span className="font-label text-xs font-bold text-light-on-surface-variant">Vehicle</span>
                <p>2-Wheeler · Insulated Carrier Bag</p>
              </div>
              <div>
                <span className="font-label text-xs font-bold text-light-on-surface-variant">Primary Zone</span>
                <p>RR Nagar / Channasandra / Kengeri</p>
              </div>
              <div>
                <span className="font-label text-xs font-bold text-light-on-surface-variant">Status</span>
                <p className="text-success font-bold">Verified Volunteer</p>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Report Issue Modal */}
      {issueTarget && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-warning" />
                <h3 className="font-display text-xl font-semibold">
                  Report Pickup Issue · {issueTarget.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIssueTarget(null)}
                className="p-1.5 rounded border border-light-outline-variant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleIssueSubmit} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-bold">
                  Describe packaging, delay, or safety issue
                </span>
                <textarea
                  rows={3}
                  required
                  value={issueText}
                  onChange={(e) => setIssueText(e.target.value)}
                  placeholder="e.g., Container lid damaged during kitchen handover"
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-sm"
                />
              </label>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIssueTarget(null)}
                  className="px-4 py-2 rounded border border-light-outline-variant text-xs font-label font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-light-error text-light-on-error text-xs font-label font-bold"
                >
                  Flag to Admin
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
