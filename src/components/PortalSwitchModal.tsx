import React, { useState } from 'react';
import {
  Building2,
  ShieldCheck,
  Store,
  Truck,
  X,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { UserRole } from '../types/secondServe';

interface PortalSwitchModalProps {
  open: boolean;
  initialTab?: 'portals' | 'login' | 'register';
  onClose: () => void;
}

export function PortalSwitchModal({
  open,
  initialTab = 'portals',
  onClose,
}: PortalSwitchModalProps) {
  const { loginAsRole, registerAccount, showToast } = usePlatform();
  const [tab, setTab] = useState<'portals' | 'login' | 'register'>(initialTab);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('kitchen@udupisagar.in');
  const [loginRole, setLoginRole] = useState<UserRole>('donor');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regOrg, setRegOrg] = useState('');
  const [regLocation, setRegLocation] = useState('RR Nagar, Bengaluru');
  const [regRole, setRegRole] = useState<Exclude<UserRole, 'admin'>>('donor');
  const [regDoc, setRegDoc] = useState('');
  const [regError, setRegError] = useState('');

  if (!open) return null;

  const handleQuickEnter = (role: UserRole) => {
    loginAsRole(role);
    onClose();
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim()) return;
    loginAsRole(loginRole);
    showToast(`Signed in to ${loginRole.toUpperCase()} workspace`);
    onClose();
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regOrg.trim()) {
      setRegError('Please fill in your full name, email address, and organisation.');
      return;
    }
    setRegError('');
    registerAccount({
      name: regName.trim(),
      email: regEmail.trim(),
      organisation: regOrg.trim(),
      location: regLocation.trim() || 'Bengaluru',
      role: regRole,
      regNumber: regDoc.trim() || 'Submitted for verification',
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="portal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-2xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
        <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between gap-4 bg-light-surface">
          <div>
            <h2 id="portal-modal-title" className="font-display text-2xl text-light-on-surface font-semibold">
              SecondServe Portal Access
            </h2>
            <p className="font-body text-sm text-light-on-surface-variant">
              Switch between role workspaces or register a donor, NGO, or volunteer account.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close portal modal"
            className="p-2 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-6 pt-4 border-b border-light-outline-variant bg-light-surface-container-low flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('portals')}
            className={`px-4 py-2 text-sm font-label font-bold rounded-t border-b-2 transition-colors whitespace-nowrap ${
              tab === 'portals'
                ? 'border-light-primary text-light-primary bg-light-surface-container-lowest'
                : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Role Portals
          </button>
          <button
            type="button"
            onClick={() => setTab('login')}
            className={`px-4 py-2 text-sm font-label font-bold rounded-t border-b-2 transition-colors whitespace-nowrap ${
              tab === 'login'
                ? 'border-light-primary text-light-primary bg-light-surface-container-lowest'
                : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`px-4 py-2 text-sm font-label font-bold rounded-t border-b-2 transition-colors whitespace-nowrap ${
              tab === 'register'
                ? 'border-light-primary text-light-primary bg-light-surface-container-lowest'
                : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Register Account
          </button>
        </div>

        <div className="p-6">
          {tab === 'portals' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleQuickEnter('donor')}
                className="text-left p-4 rounded-lg border border-light-outline-variant bg-light-surface hover:border-light-primary hover:bg-light-surface-container-low transition-colors flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
                    <Store className="w-4 h-4" />
                  </span>
                  <span className="font-mono text-xs text-light-secondary">Donor Portal</span>
                </div>
                <span className="font-title text-base font-bold text-light-on-surface">
                  Udupi Sagar Kitchen
                </span>
                <span className="font-body text-sm text-light-on-surface-variant">
                  Create surplus food listings, track status, and monitor scheduled pickups.
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickEnter('ngo')}
                className="text-left p-4 rounded-lg border border-light-outline-variant bg-light-surface hover:border-light-primary hover:bg-light-surface-container-low transition-colors flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded bg-light-secondary text-light-on-secondary flex items-center justify-center">
                    <Building2 className="w-4 h-4" />
                  </span>
                  <span className="font-mono text-xs text-light-secondary">NGO Portal</span>
                </div>
                <span className="font-title text-base font-bold text-light-on-surface">
                  Bengaluru Care Trust
                </span>
                <span className="font-body text-sm text-light-on-surface-variant">
                  Review matched surplus food, accept donations, and update meal capacity.
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickEnter('volunteer')}
                className="text-left p-4 rounded-lg border border-light-outline-variant bg-light-surface hover:border-light-primary hover:bg-light-surface-container-low transition-colors flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center">
                    <Truck className="w-4 h-4" />
                  </span>
                  <span className="font-mono text-xs text-light-secondary">Volunteer Dispatch</span>
                </div>
                <span className="font-title text-base font-bold text-light-on-surface">
                  Karthik Rao
                </span>
                <span className="font-body text-sm text-light-on-surface-variant">
                  Accept pickup assignments and confirm 7-step collection & delivery milestones.
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickEnter('admin')}
                className="text-left p-4 rounded-lg border border-light-outline-variant bg-light-surface hover:border-light-primary hover:bg-light-surface-container-low transition-colors flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </span>
                  <span className="font-mono text-xs text-light-secondary">Admin Panel</span>
                </div>
                <span className="font-title text-base font-bold text-light-on-surface">
                  Dr. Ananya Deshmukh
                </span>
                <span className="font-body text-sm text-light-on-surface-variant">
                  Verify NGOs & donors, inspect food safety flags, and review audit logs.
                </span>
              </button>
            </div>
          )}

          {tab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-bold text-light-on-surface">Account Role</span>
                <select
                  value={loginRole}
                  onChange={(e) => {
                    const role = e.target.value as UserRole;
                    setLoginRole(role);
                    if (role === 'donor') setLoginEmail('kitchen@udupisagar.in');
                    if (role === 'ngo') setLoginEmail('intake@bengalurucare.org');
                    if (role === 'volunteer') setLoginEmail('karthik.rao@secondserve.in');
                    if (role === 'admin') setLoginEmail('admin@rnsit-secondserve.edu');
                  }}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm"
                >
                  <option value="donor">Food Donor (Restaurant / Hostel / Kitchen)</option>
                  <option value="ngo">Verified NGO / Shelter</option>
                  <option value="volunteer">Volunteer Driver / Rider</option>
                  <option value="admin">Platform Administrator</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-bold text-light-on-surface">Email Address</span>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-bold text-light-on-surface">Passcode</span>
                <input
                  type="password"
                  defaultValue="secondserve-demo"
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm"
                />
              </label>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded border border-light-outline-variant font-label text-sm font-bold text-light-on-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-sm font-bold hover:bg-light-primary-container"
                >
                  Sign In to Portal
                </button>
              </div>
            </form>
          )}

          {tab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-4">
              {regError && (
                <div className="p-3 rounded bg-light-error-container text-light-on-error-container text-sm font-body">
                  {regError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-bold text-light-on-surface">Role</span>
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as Exclude<UserRole, 'admin'>)}
                    className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm"
                  >
                    <option value="donor">Food Donor</option>
                    <option value="ngo">NGO / Recipient Shelter</option>
                    <option value="volunteer">Volunteer</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-bold text-light-on-surface">Full Name</span>
                  <input
                    type="text"
                    placeholder="e.g., Priya Sharma"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-bold text-light-on-surface">Organisation / Kitchen Name</span>
                  <input
                    type="text"
                    placeholder="e.g., Annapoorna Canteen"
                    value={regOrg}
                    onChange={(e) => setRegOrg(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-bold text-light-on-surface">Email Address</span>
                  <input
                    type="email"
                    placeholder="contact@organisation.org"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-bold text-light-on-surface">Neighbourhood</span>
                  <input
                    type="text"
                    value={regLocation}
                    onChange={(e) => setRegLocation(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-bold text-light-on-surface">
                    {regRole === 'donor'
                      ? 'FSSAI License Number'
                      : regRole === 'ngo'
                        ? 'NGO Registration / 80G ID'
                        : 'Vehicle Type'}
                  </span>
                  <input
                    type="text"
                    placeholder={
                      regRole === 'donor'
                        ? 'FSSAI #11223344...'
                        : regRole === 'ngo'
                          ? 'Reg #KAR-BLR-...'
                          : '2-Wheeler / Hatchback'
                    }
                    value={regDoc}
                    onChange={(e) => setRegDoc(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-sm"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded border border-light-outline-variant font-label text-sm font-bold text-light-on-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded bg-light-primary text-light-on-primary font-label text-sm font-bold hover:bg-light-primary-container"
                >
                  Create Account &amp; Enter
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
