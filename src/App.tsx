import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { DataProvider } from '@/contexts/DataContext';
import { RouterProvider, useRouter } from '@/contexts/RouterContext';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { DashboardPage } from '@/pages/DashboardPage';
import { LeadsPage } from '@/pages/LeadsPage';
import { ColdCallsPage } from '@/pages/ColdCallsPage';
import { DealsPage } from '@/pages/DealsPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { TeamPage } from '@/pages/TeamPage';
import { UsersPage } from '@/pages/UsersPage';
import { UploadPage } from '@/pages/UploadPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { Toaster } from '@/components/ui/sonner';

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const { pathname } = useRouter();

  // Show loading screen while user/session is being restored.
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0070d6] to-[#004c91]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin" />
          <p className="text-white font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  // If user is not logged in, only render login page.
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Simple route-to-page mapping using custom RouterContext pathname.
  let PageComponent;
  switch (pathname) {
    case '/':
    case '/dashboard':
      PageComponent = <DashboardPage />;
      break;
    case '/leads':
      PageComponent = <LeadsPage />;
      break;
    case '/cold-calls':
      PageComponent = <ColdCallsPage />;
      break;
    case '/deals':
      PageComponent = <DealsPage />;
      break;
    case '/reports':
      PageComponent = <ReportsPage />;
      break;
    case '/team':
      PageComponent = <TeamPage />;
      break;
    case '/users':
      PageComponent = <UsersPage />;
      break;
    case '/upload':
      PageComponent = <UploadPage />;
      break;
    case '/analytics':
      PageComponent = <AnalyticsPage />;
      break;
    case '/settings':
      PageComponent = <SettingsPage />;
      break;
    default:
      PageComponent = <DashboardPage />;
  }

  // DataProvider + DashboardLayout are only needed for authenticated app pages.
  return (
    <DataProvider>
      <DashboardLayout>
        {PageComponent}
      </DashboardLayout>
    </DataProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <RouterProvider>
        <AppContent />
        <Toaster position="top-right" />
      </RouterProvider>
    </AuthProvider>
  );
}

export default App;
