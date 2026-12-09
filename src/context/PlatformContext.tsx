import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { IMAGE_ASSETS, INITIAL_PLATFORM_STATE } from '../data/seedData';
import {
  AuditLogEntry,
  DonationRecord,
  NotificationItem,
  PlatformState,
  PlatformUser,
  UserRole,
} from '../types/secondServe';

const STORAGE_KEY = 'secondserve_platform_state_v1';

interface CreateDonationInput {
  foodName: string;
  category: DonationRecord['category'];
  estimatedMeals: number;
  weightKg: number;
  prepTime: string;
  deadline: string;
  packagingNote: string;
  donorName?: string;
  donorLocation?: string;
}

interface RegisterAccountInput {
  name: string;
  email: string;
  organisation: string;
  location: string;
  role: Exclude<UserRole, 'admin'>;
  regNumber: string;
}

interface PlatformContextValue {
  state: PlatformState;
  activeView: 'landing' | UserRole;
  activeUser: PlatformUser | null;
  toastMessage: string | null;
  setActiveView: (view: 'landing' | UserRole) => void;
  loginAsRole: (role: UserRole) => void;
  logoutToLanding: () => void;
  registerAccount: (input: RegisterAccountInput) => void;
  createDonation: (input: CreateDonationInput) => DonationRecord;
  updateDonation: (id: string, patch: Partial<DonationRecord>) => void;
  cancelDonation: (id: string) => void;
  approveDonationSafety: (id: string) => void;
  flagDonationSafety: (id: string, reason: string) => void;
  ngoAcceptDonation: (id: string) => void;
  ngoDeclineMatch: (id: string) => void;
  ngoConfirmReceipt: (id: string, note: string) => void;
  updateNgoCapacity: (totalCapacityMeals: number, usedCapacityMeals: number) => void;
  volunteerAcceptAssignment: (id: string) => void;
  volunteerDeclineAssignment: (id: string) => void;
  volunteerAdvanceStep: (id: string) => void;
  volunteerReportIssue: (id: string, issueText: string) => void;
  toggleVolunteerAvailability: () => void;
  resolveVerification: (id: string, decision: 'Approved' | 'Rejected') => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (role: UserRole) => void;
  resetDemoData: () => void;
  showToast: (msg: string) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

function formatNowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function formatNowTimestamp(): string {
  const d = new Date();
  const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return `${date} ${formatNowTime()}`;
}

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlatformState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as PlatformState;
      }
    } catch {
      // ignore parse errors
    }
    return INITIAL_PLATFORM_STATE;
  });

  const [activeView, setActiveView] = useState<'landing' | UserRole>('landing');
  const [activeUser, setActiveUser] = useState<PlatformUser | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota issues
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const appendAudit = (prev: PlatformState, action: string, target: string): AuditLogEntry[] => [
    {
      id: `AUD-${Math.floor(410 + Math.random() * 580)}`,
      timestamp: formatNowTimestamp(),
      adminName: 'Dr. A. Deshmukh',
      action,
      target,
    },
    ...prev.auditLogs,
  ];

  const appendNotification = (
    prev: PlatformState,
    role: UserRole,
    title: string,
    detail: string,
  ): NotificationItem[] => [
    {
      id: `NTF-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      role,
      title,
      detail,
      time: 'Just now',
      read: false,
    },
    ...prev.notifications,
  ];

  const loginAsRole = (role: UserRole) => {
    const matched = state.users.find((u) => u.role === role) ?? INITIAL_PLATFORM_STATE.users[0];
    setActiveUser(matched);
    setActiveView(role);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const logoutToLanding = () => {
    setActiveView('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const registerAccount = (input: RegisterAccountInput) => {
    const initials = input.organisation
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const newUser: PlatformUser = {
      id: `usr-${Date.now()}`,
      name: input.name,
      email: input.email,
      role: input.role,
      organisation: input.organisation,
      location: input.location,
      verified: input.role === 'volunteer',
      initials: initials || 'SS',
      vehicleOrCapacity: input.regNumber,
    };

    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      verifications:
        input.role === 'ngo' || input.role === 'donor'
          ? [
              {
                id: `VER-${Math.floor(110 + Math.random() * 880)}`,
                entityName: input.organisation,
                entityType: input.role === 'ngo' ? 'NGO' : 'Donor',
                registrationDetail: input.regNumber || 'Registration submitted for review',
                location: input.location,
                submittedAt: formatNowTimestamp(),
                status: 'Pending',
              },
              ...prev.verifications,
            ]
          : prev.verifications,
      notifications: appendNotification(
        prev,
        'admin',
        `New ${input.role.toUpperCase()} Registration`,
        `${input.organisation} (${input.location}) registered and awaits review.`,
      ),
    }));

    setActiveUser(newUser);
    setActiveView(input.role);
    showToast(`Signed in as ${input.organisation}`);
  };

  const createDonation = (input: CreateDonationInput): DonationRecord => {
    const numId = 2055 + state.donations.length;
    const newId = `DON-${numId}`;
    const hasTempOrSeal =
      input.packagingNote.toLowerCase().includes('seal') ||
      input.packagingNote.toLowerCase().includes('°c') ||
      input.packagingNote.toLowerCase().includes('hot') ||
      input.packagingNote.toLowerCase().includes('pack') ||
      input.packagingNote.toLowerCase().includes('crate');

    const status = hasTempOrSeal ? 'Under Review' : 'Flagged';
    const imageMap: Record<DonationRecord['category'], string> = {
      'Cooked Meal (Veg)': IMAGE_ASSETS.foodPulaoTray,
      'Cooked Meal (Non-Veg)': IMAGE_ASSETS.heroCommunityFood,
      'Bakery & Bread': IMAGE_ASSETS.foodBakeryBread,
      'Packaged Dry Goods': IMAGE_ASSETS.foodChapatiCurry,
    };

    const record: DonationRecord = {
      id: newId,
      foodName: input.foodName,
      category: input.category,
      weightKg: input.weightKg,
      estimatedMeals: input.estimatedMeals,
      donorId: activeUser?.id || 'usr-donor-1',
      donorName: input.donorName || 'Udupi Sagar Kitchen',
      donorLocation: input.donorLocation || 'RR Nagar',
      donorAddress: '14th Cross, BEML Layout, RR Nagar, Bengaluru 560098',
      prepTime: input.prepTime,
      deadline: input.deadline,
      packagingNote: input.packagingNote,
      status,
      imageUrl: imageMap[input.category],
      distanceKm: 2.4,
      currentStepIndex: 0,
      stepTimestamps: {
        received: formatNowTime(),
      },
      safetyFlagReason: hasTempOrSeal ? undefined : 'Packaging or storage temperature details need review',
      createdAt: formatNowTimestamp(),
    };

    setState((prev) => ({
      ...prev,
      donations: [record, ...prev.donations],
      notifications: appendNotification(
        prev,
        'admin',
        `Safety Check Required: ${newId}`,
        `${record.foodName} (~${record.estimatedMeals} meals) submitted by ${record.donorName}.`,
      ),
    }));

    showToast(`${newId} submitted for safety check`);
    return record;
  };

  const updateDonation = (id: string, patch: Partial<DonationRecord>) => {
    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
    showToast(`Updated ${id}`);
  };

  const cancelDonation = (id: string) => {
    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) => (d.id === id ? { ...d, status: 'Cancelled' } : d)),
    }));
    showToast(`Cancelled donation ${id}`);
  };

  const approveDonationSafety = (id: string) => {
    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) =>
        d.id === id ? { ...d, status: 'Listed', safetyFlagReason: undefined } : d,
      ),
      auditLogs: appendAudit(prev, 'Approved Food Safety Listing', id),
      notifications: appendNotification(
        prev,
        'ngo',
        `New Verified Surplus: ${id}`,
        `A newly approved food listing (${id}) is now available for acceptance.`,
      ),
    }));
    showToast(`${id} approved and listed for NGO matching`);
  };

  const flagDonationSafety = (id: string, reason: string) => {
    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) =>
        d.id === id ? { ...d, status: 'Flagged', safetyFlagReason: reason } : d,
      ),
      auditLogs: appendAudit(prev, `Flagged Safety Issue: ${reason}`, id),
    }));
    showToast(`${id} flagged for attention`);
  };

  const ngoAcceptDonation = (id: string) => {
    const now = formatNowTime();
    setState((prev) => {
      const target = prev.donations.find((d) => d.id === id);
      if (!target) return prev;
      return {
        ...prev,
        donations: prev.donations.map((d) =>
          d.id === id
            ? {
                ...d,
                status: 'Matched',
                matchedNgoId: prev.ngoProfile.id,
                matchedNgoName: prev.ngoProfile.name,
                matchedNgoAddress: prev.ngoProfile.address,
                currentStepIndex: Math.max(d.currentStepIndex, 1),
                stepTimestamps: {
                  ...d.stepTimestamps,
                  accepted: d.stepTimestamps.accepted || now,
                },
              }
            : d,
        ),
        notifications: appendNotification(
          prev,
          'volunteer',
          `Pickup Ready: ${id}`,
          `${prev.ngoProfile.name} accepted ${target.foodName}. Available for pickup assignment.`,
        ),
      };
    });
    showToast(`Locked & accepted ${id} for ${state.ngoProfile.name}`);
  };

  const ngoDeclineMatch = (id: string) => {
    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) =>
        d.id === id
          ? {
              ...d,
              status: 'Listed',
              matchedNgoId: undefined,
              matchedNgoName: undefined,
            }
          : d,
      ),
    }));
    showToast(`Declined match for ${id}; returned to open pool`);
  };

  const ngoConfirmReceipt = (id: string, note: string) => {
    const now = formatNowTime();
    setState((prev) => {
      const target = prev.donations.find((d) => d.id === id);
      return {
        ...prev,
        donations: prev.donations.map((d) =>
          d.id === id
            ? {
                ...d,
                status: 'Delivered',
                currentStepIndex: 6,
                receiptNote: note || 'Confirmed received in clean sealed containers.',
                stepTimestamps: {
                  ...d.stepTimestamps,
                  delivered: d.stepTimestamps.delivered || now,
                  confirmed: now,
                },
              }
            : d,
        ),
        auditLogs: appendAudit(
          prev,
          'NGO Confirmed Delivery Receipt',
          `${id} (${target?.estimatedMeals ?? 0} est. meals)`,
        ),
        notifications: appendNotification(
          prev,
          'donor',
          `Delivery Confirmed: ${id}`,
          `${prev.ngoProfile.name} signed off receipt of ${target?.foodName || id}.`,
        ),
      };
    });
    showToast(`Receipt confirmed for ${id}`);
  };

  const updateNgoCapacity = (totalCapacityMeals: number, usedCapacityMeals: number) => {
    setState((prev) => ({
      ...prev,
      ngoProfile: {
        ...prev.ngoProfile,
        totalCapacityMeals: Math.max(10, totalCapacityMeals),
        usedCapacityMeals: Math.min(Math.max(0, usedCapacityMeals), Math.max(10, totalCapacityMeals)),
      },
    }));
    showToast('Receiving capacity updated');
  };

  const volunteerAcceptAssignment = (id: string) => {
    const now = formatNowTime();
    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) =>
        d.id === id
          ? {
              ...d,
              status: 'Pickup Assigned',
              volunteerId: 'usr-vol-1',
              volunteerName: 'Karthik Rao',
              assignmentId: d.assignmentId || `ASG-${905 + Math.floor(Math.random() * 80)}`,
              matchedNgoId: d.matchedNgoId || prev.ngoProfile.id,
              matchedNgoName: d.matchedNgoName || prev.ngoProfile.name,
              matchedNgoAddress: d.matchedNgoAddress || prev.ngoProfile.address,
              currentStepIndex: 2,
              stepTimestamps: {
                ...d.stepTimestamps,
                accepted: d.stepTimestamps.accepted || now,
                to_donor: 'In Progress',
              },
            }
          : d,
      ),
      notifications: appendNotification(
        prev,
        'donor',
        `Volunteer Assigned: ${id}`,
        `Karthik Rao accepted pickup assignment for ${id}.`,
      ),
    }));
    showToast(`Accepted pickup assignment for ${id}`);
  };

  const volunteerDeclineAssignment = (id: string) => {
    showToast(`Skipped assignment ${id} for now`);
  };

  const volunteerAdvanceStep = (id: string) => {
    const now = formatNowTime();
    setState((prev) => {
      const target = prev.donations.find((d) => d.id === id);
      if (!target) return prev;
      const nextIdx = Math.min(5, target.currentStepIndex + 1);
      const timestamps = { ...target.stepTimestamps };
      let nextStatus = target.status;

      if (nextIdx === 3) {
        timestamps.to_donor = now;
        timestamps.collected = now;
        nextStatus = 'Collected';
      } else if (nextIdx === 4) {
        timestamps.to_ngo = now;
        nextStatus = 'In Transit';
      } else if (nextIdx === 5) {
        timestamps.delivered = now;
        nextStatus = 'Delivered';
      }

      return {
        ...prev,
        donations: prev.donations.map((d) =>
          d.id === id
            ? {
                ...d,
                status: nextStatus,
                currentStepIndex: nextIdx,
                stepTimestamps: timestamps,
              }
            : d,
        ),
        notifications: appendNotification(
          prev,
          'ngo',
          `Delivery Update: ${id}`,
          `${target.foodName} status updated to ${nextStatus}.`,
        ),
      };
    });
    showToast(`Milestone updated for ${id}`);
  };

  const volunteerReportIssue = (id: string, issueText: string) => {
    setState((prev) => ({
      ...prev,
      donations: prev.donations.map((d) =>
        d.id === id
          ? {
              ...d,
              status: 'Flagged',
              safetyFlagReason: `Volunteer report: ${issueText}`,
            }
          : d,
      ),
      auditLogs: appendAudit(prev, `Volunteer Reported Issue: ${issueText}`, id),
      notifications: appendNotification(
        prev,
        'admin',
        `Issue Reported on ${id}`,
        `Karthik Rao reported: ${issueText}`,
      ),
    }));
    showToast(`Issue logged for ${id} and sent to Admin`);
  };

  const toggleVolunteerAvailability = () => {
    setState((prev) => ({
      ...prev,
      volunteerAvailable: !prev.volunteerAvailable,
    }));
  };

  const resolveVerification = (id: string, decision: 'Approved' | 'Rejected') => {
    setState((prev) => {
      const req = prev.verifications.find((v) => v.id === id);
      if (!req) return prev;
      const actionVerb = decision === 'Approved' ? 'Approved' : 'Rejected';
      return {
        ...prev,
        verifications: prev.verifications.map((v) => (v.id === id ? { ...v, status: decision } : v)),
        auditLogs: appendAudit(prev, `${actionVerb} ${req.entityType} Verification`, `${req.id} (${req.entityName})`),
      };
    });
    showToast(`Verification request ${decision.toLowerCase()}`);
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = (role: UserRole) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.role === role ? { ...n, read: true } : n)),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_PLATFORM_STATE);
    showToast('Platform restored to demonstration seed dataset');
  };

  const value = useMemo<PlatformContextValue>(
    () => ({
      state,
      activeView,
      activeUser,
      toastMessage,
      setActiveView,
      loginAsRole,
      logoutToLanding,
      registerAccount,
      createDonation,
      updateDonation,
      cancelDonation,
      approveDonationSafety,
      flagDonationSafety,
      ngoAcceptDonation,
      ngoDeclineMatch,
      ngoConfirmReceipt,
      updateNgoCapacity,
      volunteerAcceptAssignment,
      volunteerDeclineAssignment,
      volunteerAdvanceStep,
      volunteerReportIssue,
      toggleVolunteerAvailability,
      resolveVerification,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoData,
      showToast,
    }),
    [state, activeView, activeUser, toastMessage],
  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
