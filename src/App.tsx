import { AdminDashboard } from './components/AdminDashboard';
import { DonorDashboard } from './components/DonorDashboard';
import { LandingPage } from './components/LandingPage';
import { NgoDashboard } from './components/NgoDashboard';
import { VolunteerDashboard } from './components/VolunteerDashboard';
import { PlatformProvider, usePlatform } from './context/PlatformContext';

function SecondServeRouter() {
  const { activeView, toastMessage } = usePlatform();

  return (
    <>
      {activeView === 'landing' && <LandingPage />}
      {activeView === 'donor' && <DonorDashboard />}
      {activeView === 'ngo' && <NgoDashboard />}
      {activeView === 'volunteer' && <VolunteerDashboard />}
      {activeView === 'admin' && <AdminDashboard />}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-light-primary text-light-on-primary border border-light-on-primary/20 shadow-md font-label text-xs font-bold"
        >
          {toastMessage}
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <PlatformProvider>
      <SecondServeRouter />
    </PlatformProvider>
  );
}
