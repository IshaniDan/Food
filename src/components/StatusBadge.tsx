import { AlertTriangle, CheckCircle2, Clock, ShieldAlert, Truck } from 'lucide-react';
import { DonationStatus } from '../types/secondServe';

export function StatusBadge({ status }: { status: DonationStatus }) {
  switch (status) {
    case 'Delivered':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-success-container text-on-success-container font-label text-xs font-bold whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Delivered</span>
        </span>
      );
    case 'Pickup Assigned':
    case 'Collected':
    case 'In Transit':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-xs font-bold whitespace-nowrap">
          <Truck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    case 'Matched':
    case 'Listed':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-light-surface-container text-light-primary border border-light-outline-variant font-label text-xs font-bold whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    case 'Under Review':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-warning-container text-on-warning-container font-label text-xs font-bold whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Under Review</span>
        </span>
      );
    case 'Flagged':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-light-error-container text-light-on-error-container font-label text-xs font-bold whitespace-nowrap">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Requires Attention</span>
        </span>
      );
    case 'Cancelled':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-light-surface-container text-light-on-surface-variant font-label text-xs font-bold whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
      </span>
      );
  }
}
