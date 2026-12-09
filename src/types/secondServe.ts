export type UserRole = 'donor' | 'ngo' | 'volunteer' | 'admin';

export type DonationStatus =
  | 'Under Review'
  | 'Flagged'
  | 'Listed'
  | 'Matched'
  | 'Pickup Assigned'
  | 'Collected'
  | 'In Transit'
  | 'Delivered'
  | 'Cancelled';

export type LifecycleStepKey =
  | 'received'
  | 'accepted'
  | 'to_donor'
  | 'collected'
  | 'to_ngo'
  | 'delivered'
  | 'confirmed';

export interface LifecycleTimestamp {
  received?: string;
  accepted?: string;
  to_donor?: string;
  collected?: string;
  to_ngo?: string;
  delivered?: string;
  confirmed?: string;
}

export interface DonationRecord {
  id: string;
  foodName: string;
  category: 'Cooked Meal (Veg)' | 'Cooked Meal (Non-Veg)' | 'Bakery & Bread' | 'Packaged Dry Goods';
  weightKg: number;
  estimatedMeals: number;
  donorId: string;
  donorName: string;
  donorLocation: string;
  donorAddress: string;
  prepTime: string;
  deadline: string;
  packagingNote: string;
  status: DonationStatus;
  imageUrl?: string;
  distanceKm: number;
  matchedNgoId?: string;
  matchedNgoName?: string;
  matchedNgoAddress?: string;
  volunteerId?: string;
  volunteerName?: string;
  assignmentId?: string;
  scheduledPickup?: string;
  currentStepIndex: number; // 0..6 for the 7 lifecycle steps
  stepTimestamps: LifecycleTimestamp;
  safetyFlagReason?: string;
  receiptNote?: string;
  createdAt: string;
}

export interface VerificationRequest {
  id: string;
  entityName: string;
  entityType: 'NGO' | 'Donor';
  registrationDetail: string;
  location: string;
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  adminName: string;
  action: string;
  target: string;
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organisation: string;
  location: string;
  verified: boolean;
  initials: string;
  vehicleOrCapacity?: string;
}

export interface NotificationItem {
  id: string;
  role: UserRole;
  title: string;
  detail: string;
  time: string;
  read: boolean;
}

export interface NgoProfileState {
  id: string;
  name: string;
  location: string;
  address: string;
  totalCapacityMeals: number;
  usedCapacityMeals: number;
  verified: boolean;
}

export interface PlatformState {
  donations: DonationRecord[];
  verifications: VerificationRequest[];
  auditLogs: AuditLogEntry[];
  users: PlatformUser[];
  notifications: NotificationItem[];
  ngoProfile: NgoProfileState;
  volunteerAvailable: boolean;
  baselineCompletedPickups: number;
  baselineMealsProvided: number;
  baselineFoodDivertedKg: number;
}
