import React, { useState } from 'react';
import {
  BarChart3,
  ClipboardList,
  GitBranch,
  HeartPulse,
  Home,
  LayoutDashboard,
  RotateCcw,
  Settings,
  ShieldCheck,
  Store,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { DonationRecord } from '../types/secondServe';
import { PortalSwitchModal } from './PortalSwitchModal';
import { StatusBadge } from './StatusBadge';

type AdminTab =
  | 'overview'
  | 'users'
  | 'donor-verify'
  | 'ngo-verify'
  | 'volunteers'
  | 'donations'
  | 'matching'
  | 'monitoring'
  | 'safety'
  | 'reports'
  | 'settings';

export function AdminDashboard() {
  const {
    state,
    logoutToLanding,
    resolveVerification,
    approveDonationSafety,
    flagDonationSafety,
    resetDemoData,
    showToast,
  } = usePlatform();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [portalModalOpen, setPortalModalOpen] = useState(false);
  const [inspectTarget, setInspectTarget] = useState<DonationRecord | null>(null);
  const [flagReason, setFlagReason] = useState('');

  const pendingVerifications = state.verifications.filter((v) => v.status === 'Pending');
  const pendingNgoCount = pendingVerifications.filter((v) => v.entityType === 'NGO').length;

  const safetyQueue = state.donations.filter((d) =>
    ['Flagged', 'Under Review'].includes(d.status),
  );
  const attentionCount = state.donations.filter((d) => d.status === 'Flagged').length;

  const confirmedDeliveries = state.donations.filter(
    (d) => d.status === 'Delivered' && d.currentStepIndex >= 6,
  );

  const handleInspectApprove = () => {
    if (!inspectTarget) return;
    approveDonationSafety(inspectTarget.id);
    setInspectTarget(null);
  };

  const handleInspectFlag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectTarget) return;
    flagDonationSafety(
      inspectTarget.id,
      flagReason.trim() || 'Missing storage temperature verification',
    );
    setFlagReason('');
    setInspectTarget(null);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface-container-low text-light-on-surface">
      {/* Admin Control Panel Sidebar (Deep Forest Green) */}
      <aside className="w-full lg:w-64 shrink-0 bg-light-primary text-light-on-primary flex flex-col justify-between lg:min-h-screen">
        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-light-on-primary/20">
            <span className="w-8 h-8 rounded bg-light-on-primary text-light-primary flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="font-display text-lg font-bold leading-none">SecondServe</span>
              <span className="font-label text-[11px] font-bold text-light-on-primary-container">
                Admin Control Panel
              </span>
            </div>
          </div>

          <nav aria-label="Administrator Navigation" className="flex flex-col gap-1 text-sm">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'users', label: 'User Management', icon: Users },
              { id: 'donor-verify', label: 'Donor Verification', icon: Store },
              {
                id: 'ngo-verify',
                label: 'NGO Verification',
                icon: ShieldCheck,
                badge: pendingNgoCount,
                badgeClass: 'bg-warning text-on-warning',
              },
              { id: 'volunteers', label: 'Volunteer Management', icon: Truck },
              { id: 'donations', label: 'Donation Management', icon: ClipboardList },
              { id: 'matching', label: 'Matching Management', icon: GitBranch },
              { id: 'monitoring', label: 'Pickup & Delivery', icon: Truck },
              {
                id: 'safety',
                label: 'Food Safety Review',
                icon: HeartPulse,
                badge: safetyQueue.length,
                badgeClass: 'bg-light-error text-light-on-error',
              },
              { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
              { id: 'settings', label: 'System Settings', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as AdminTab)}
                  className={`flex items-center justify-between px-3.5 py-1.5 rounded text-left transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-light-primary-container text-light-on-primary font-label text-xs font-bold'
                      : 'text-light-on-primary-container hover:bg-light-primary-container font-body text-sm'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded font-label text-[11px] font-bold tabular-nums ${item.badgeClass}`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-light-on-primary/20 flex flex-col gap-1">
            <button
              type="button"
              onClick={() => setPortalModalOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded text-xs font-label font-bold text-light-on-primary hover:bg-light-primary-container"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Switch Role Portal</span>
            </button>
            <button
              type="button"
              onClick={logoutToLanding}
              className="flex items-center gap-2 px-3 py-1.5 rounded text-xs font-body text-light-on-primary-container hover:bg-light-primary-container"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Public Site</span>
            </button>
          </div>
        </div>

        <div className="p-6 border-t border-light-on-primary/20 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded bg-light-on-primary text-light-primary flex items-center justify-center font-label text-xs font-bold shrink-0">
            AD
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-xs font-bold truncate">Dr. Ananya Deshmukh</span>
            <span className="font-body text-xs text-light-on-primary-container truncate">
              Platform Administrator
            </span>
          </div>
        </div>
      </aside>

      {/* Main Admin Control Panel */}
      <main className="flex-1 p-6 lg:p-8 flex flex-col gap-6 max-w-7xl">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
          <div>
            <h1 className="font-display text-[28px] leading-tight font-semibold text-light-on-surface">
              Platform Oversight &amp; Governance
            </h1>
            <p className="font-body text-sm text-light-on-surface-variant">
              All verifications require explicit human review. Every administrative action is logged to{' '}
              <span className="font-mono">auditLogs</span>.
            </p>
          </div>
          <span className="font-mono text-xs text-light-on-surface-variant whitespace-nowrap">
            RNSIT Bengaluru Instance
          </span>
        </header>

        {tab === 'overview' && (
          <>
            {/* 8 Admin Oversight Metrics */}
            <section aria-label="Platform Oversight Metrics" className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Total Registered Users
                </span>
                <span className="font-display text-[28px] font-semibold text-light-on-surface tabular-nums">
                  {58 + state.users.length}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Registered Donors
                </span>
                <span className="font-display text-[28px] font-semibold text-light-on-surface tabular-nums">
                  {16 + state.users.filter((u) => u.role === 'donor').length}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Verified NGOs
                </span>
                <span className="font-display text-[28px] font-semibold text-success tabular-nums">
                  {9 + state.verifications.filter((v) => v.entityType === 'NGO' && v.status === 'Approved').length}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Registered Volunteers
                </span>
                <span className="font-display text-[28px] font-semibold text-light-on-surface tabular-nums">
                  {33 + state.users.filter((u) => u.role === 'volunteer').length}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Total Donations
                </span>
                <span className="font-display text-[28px] font-semibold text-light-on-surface tabular-nums">
                  {45 + state.donations.length}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Successful Deliveries
                </span>
                <span className="font-display text-[28px] font-semibold text-light-primary tabular-nums">
                  {41 + confirmedDeliveries.length}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Pending Verifications
                </span>
                <span className="font-display text-[28px] font-semibold text-warning tabular-nums">
                  {pendingVerifications.length}
                </span>
              </article>
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-4 flex flex-col gap-1">
                <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  Requires Attention
                </span>
                <span className="font-display text-[28px] font-semibold text-light-error tabular-nums">
                  {safetyQueue.length}
                </span>
              </article>
            </section>

            {/* Verification Queue & Food Safety Review */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Pending Verification Requests */}
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                  <h2 className="font-headline text-lg font-bold text-light-on-surface">
                    Pending Verification Requests
                  </h2>
                  <span className="font-label text-[11px] font-bold text-warning">
                    Manual Approval Required
                  </span>
                </div>

                {pendingVerifications.length === 0 ? (
                  <p className="font-body text-sm text-light-on-surface-variant py-4">
                    All verification requests have been reviewed.
                  </p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {pendingVerifications.map((req) => (
                      <div
                        key={req.id}
                        className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-4"
                      >
                        <div>
                          <span className="font-title text-sm font-bold text-light-on-surface">
                            {req.entityName}
                          </span>
                          <p className="font-body text-xs text-light-on-surface-variant">
                            {req.entityType} · {req.registrationDetail}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => resolveVerification(req.id, 'Rejected')}
                            className="px-2.5 py-1.5 rounded border border-light-outline-variant font-label text-xs font-bold text-light-error hover:bg-light-error-container/40"
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            onClick={() => resolveVerification(req.id, 'Approved')}
                            className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-xs font-bold hover:bg-light-primary-container"
                          >
                            Verify {req.entityType}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Food Safety & Attention Flags */}
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                  <h2 className="font-headline text-lg font-bold text-light-on-surface">
                    Food Safety &amp; Attention Flags
                  </h2>
                  <span className="font-label text-[11px] font-bold text-light-on-surface-variant">
                    FSSAI Rule Checks
                  </span>
                </div>

                {safetyQueue.length === 0 ? (
                  <p className="font-body text-sm text-light-on-surface-variant py-4">
                    No food safety flags or pending inspections remain.
                  </p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {safetyQueue.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs text-light-on-surface-variant">
                              {item.id}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded font-label text-[11px] font-bold ${
                                item.status === 'Flagged'
                                  ? 'bg-light-error-container text-light-on-error-container'
                                  : 'bg-warning-container text-on-warning-container'
                              }`}
                            >
                              {item.status === 'Flagged'
                                ? 'Requires Admin Attention'
                                : 'Eligible for Review'}
                            </span>
                          </div>
                          <p className="font-body text-xs text-light-on-surface mt-1.5">
                            {item.foodName} —{' '}
                            {item.safetyFlagReason ||
                              'Information Complete, awaiting sign-off'}
                          </p>
                        </div>
                        {item.status === 'Flagged' ? (
                          <button
                            type="button"
                            onClick={() => setInspectTarget(item)}
                            className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-xs font-bold text-light-primary hover:bg-light-surface shrink-0"
                          >
                            Inspect
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => approveDonationSafety(item.id)}
                            className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-xs font-bold hover:bg-light-primary-container shrink-0"
                          >
                            Approve
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Traceable Audit Trail */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-x-auto">
              <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
                <h2 className="font-headline text-lg font-bold text-light-on-surface">
                  Recent Administrative Audit Log
                </h2>
                <span className="font-mono text-xs text-light-on-surface-variant">
                  Immutable trace · {attentionCount} active flag(s)
                </span>
              </div>
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                      Timestamp
                    </th>
                    <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                      Admin
                    </th>
                    <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                      Action
                    </th>
                    <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold text-light-on-surface-variant">
                      Target
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-xs">
                  {state.auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-2.5 font-mono text-xs tabular-nums">{log.timestamp}</td>
                      <td className="px-4 py-2.5">{log.adminName}</td>
                      <td className="px-4 py-2.5">{log.action}</td>
                      <td className="px-4 py-2.5 font-mono text-xs">{log.target}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}

        {(tab === 'users' || tab === 'volunteers') && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-x-auto">
            <div className="px-6 py-4 border-b border-light-outline-variant">
              <h2 className="font-headline text-lg font-bold">
                {tab === 'volunteers' ? 'Registered Volunteers' : 'Platform User Directory'}
              </h2>
            </div>
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold">Name</th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold">Organisation</th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold">Role</th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold">Location</th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold">Credential</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant text-sm">
                {state.users
                  .filter((u) => (tab === 'volunteers' ? u.role === 'volunteer' : true))
                  .map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3 font-bold">{u.name}</td>
                      <td className="px-4 py-3">{u.organisation}</td>
                      <td className="px-4 py-3 font-mono text-xs uppercase">{u.role}</td>
                      <td className="px-4 py-3">{u.location}</td>
                      <td className="px-4 py-3 font-mono text-xs text-light-on-surface-variant">
                        {u.vehicleOrCapacity || 'Verified'}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </section>
        )}

        {(tab === 'donor-verify' || tab === 'ngo-verify') && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
            <h2 className="font-headline text-lg font-bold">
              {tab === 'donor-verify' ? 'Donor Verification Queue' : 'NGO Verification Queue'}
            </h2>
            <div className="flex flex-col gap-3">
              {state.verifications
                .filter((v) =>
                  tab === 'donor-verify' ? v.entityType === 'Donor' : v.entityType === 'NGO',
                )
                .map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-4"
                  >
                    <div>
                      <span className="font-title text-sm font-bold">{req.entityName}</span>
                      <p className="font-body text-xs text-light-on-surface-variant">
                        {req.registrationDetail} · {req.location} · Status: <strong>{req.status}</strong>
                      </p>
                    </div>
                    {req.status === 'Pending' && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => resolveVerification(req.id, 'Rejected')}
                          className="px-3 py-1.5 rounded border border-light-outline-variant font-label text-xs font-bold text-light-error"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => resolveVerification(req.id, 'Approved')}
                          className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-xs font-bold"
                        >
                          Approve
                        </button>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </section>
        )}

        {(tab === 'donations' || tab === 'matching' || tab === 'monitoring' || tab === 'safety') && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-x-auto">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h2 className="font-headline text-lg font-bold">
                {tab === 'safety'
                  ? 'Food Safety Review Queue'
                  : tab === 'matching'
                    ? 'NGO Matching Coordination'
                    : tab === 'monitoring'
                      ? 'Active Pickup & Delivery Monitoring'
                      : 'All Platform Donations'}
              </h2>
            </div>
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold">Donation</th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold">Donor</th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold">NGO / Volunteer</th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold">Status</th>
                  <th scope="col" className="px-4 py-2.5 font-label text-xs font-bold">Governance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant text-sm">
                {state.donations
                  .filter((d) =>
                    tab === 'safety'
                      ? ['Flagged', 'Under Review'].includes(d.status)
                      : tab === 'monitoring'
                        ? ['Pickup Assigned', 'Collected', 'In Transit', 'Delivered'].includes(d.status)
                        : true,
                  )
                  .map((d) => (
                    <tr key={d.id}>
                      <td className="px-4 py-3">
                        <div className="font-bold">{d.foodName}</div>
                        <div className="font-mono text-xs text-light-on-surface-variant">
                          {d.id} · {d.weightKg} kg
                        </div>
                      </td>
                      <td className="px-4 py-3">{d.donorName}</td>
                      <td className="px-4 py-3 text-xs">
                        {d.matchedNgoName || 'Unassigned'} · {d.volunteerName || 'No rider'}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={d.status} />
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setInspectTarget(d)}
                          className="font-label text-xs font-bold text-light-primary hover:underline"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </section>
        )}

        {tab === 'reports' && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-2">
              <span className="font-label text-xs font-bold text-light-on-surface-variant">
                Confirmed Deliveries (Seed + Live)
              </span>
              <span className="font-display text-4xl font-semibold text-light-primary tabular-nums">
                {state.baselineCompletedPickups + confirmedDeliveries.length}
              </span>
              <p className="font-body text-xs text-light-on-surface-variant">
                Every completed pickup carries NGO handover sign-off.
              </p>
            </article>
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-2">
              <span className="font-label text-xs font-bold text-light-on-surface-variant">
                Audit Log Events Recorded
              </span>
              <span className="font-display text-4xl font-semibold text-light-on-surface tabular-nums">
                {state.auditLogs.length}
              </span>
              <p className="font-body text-xs text-light-on-surface-variant">
                Immutable governance trace for verification &amp; safety actions.
              </p>
            </article>
            <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-2">
              <span className="font-label text-xs font-bold text-light-on-surface-variant">
                Estimated Diverted Food Weight
              </span>
              <span className="font-display text-4xl font-semibold text-success tabular-nums">
                ~{state.baselineFoodDivertedKg + confirmedDeliveries.reduce((s, d) => s + d.weightKg, 0)} kg
              </span>
              <p className="font-body text-xs text-light-on-surface-variant">
                Derived strictly from logged container weights.
              </p>
            </article>
          </section>
        )}

        {tab === 'settings' && (
          <section className="max-w-xl bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
            <h2 className="font-headline text-lg font-bold">System Settings &amp; Dataset Controls</h2>
            <p className="font-body text-sm text-light-on-surface-variant">
              SecondServe stores live workflow changes locally so you can test Donor, NGO, Volunteer, and Admin handoffs seamlessly.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => showToast('FSSAI safety threshold rules saved')}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-xs font-bold"
              >
                Save Governance Rules
              </button>
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant font-label text-xs font-bold text-light-on-surface hover:bg-light-surface-container-low"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Demonstration Dataset</span>
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Food Safety Inspect Modal */}
      {inspectTarget && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <div>
                <span className="font-mono text-xs text-light-secondary">{inspectTarget.id}</span>
                <h3 className="font-display text-xl font-semibold">
                  Safety Inspection · {inspectTarget.foodName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectTarget(null)}
                className="p-1.5 rounded border border-light-outline-variant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-sm flex flex-col gap-1.5">
              <p><strong>Donor:</strong> {inspectTarget.donorName} ({inspectTarget.donorLocation})</p>
              <p><strong>Prep &amp; Deadline:</strong> {inspectTarget.prepTime} → {inspectTarget.deadline}</p>
              <p><strong>Volume:</strong> {inspectTarget.weightKg} kg (~{inspectTarget.estimatedMeals} meals)</p>
              <p className="p-3 rounded bg-light-surface-container-low text-xs">
                <strong>Packaging Declaration:</strong> {inspectTarget.packagingNote}
              </p>
              {inspectTarget.safetyFlagReason && (
                <p className="p-3 rounded bg-light-error-container text-light-on-error-container text-xs font-bold">
                  Flagged Reason: {inspectTarget.safetyFlagReason}
                </p>
              )}
            </div>
            <form onSubmit={handleInspectFlag} className="flex flex-col gap-3 border-t border-light-outline-variant pt-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-bold">Optional Flag Note (if withholding)</span>
                <input
                  type="text"
                  value={flagReason}
                  onChange={(e) => setFlagReason(e.target.value)}
                  placeholder="e.g., Request kitchen temperature verification"
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-sm"
                />
              </label>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded border border-light-outline-variant text-light-error font-label text-xs font-bold"
                >
                  Keep Flagged
                </button>
                <button
                  type="button"
                  onClick={handleInspectApprove}
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-xs font-bold"
                >
                  Approve &amp; List Donation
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
