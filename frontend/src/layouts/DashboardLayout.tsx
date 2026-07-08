import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useUIStore } from '@store/ui.store';
import { useAuthStore } from '@store/auth.store';
import Sidebar from '@components/layout/Sidebar';
import TopNav from '@components/layout/TopNav';
import Footer from '@components/layout/Footer';
import MobileNav from '@components/layout/MobileNav';
import { useNotificationSocket } from '@hooks/useNotifications';
import { socketService } from '@services/socket.service';
import { cn } from '@utils/cn';

export default function DashboardLayout() {
  const { sidebarCollapsed } = useUIStore();
  const { isAuthenticated } = useAuthStore();

  useNotificationSocket();

  useEffect(() => {
    if (!isAuthenticated) {
      socketService.disconnect();
    }
  }, [isAuthenticated]);

  return (
    <div className="flex min-h-screen bg-brand-primary">

      {/* Desktop sidebar — hidden on mobile */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Main content column */}
      <div
        className={cn(
          'flex-1 flex flex-col transition-all duration-300',
          'md:ml-[280px]',
          sidebarCollapsed && 'md:ml-16'
        )}
      >
        {/* Top navigation bar */}
        <TopNav />

        {/*
          Main scrollable area
          - id="main-content" targets the SkipLink for keyboard/a11y
          - pb-24 md:pb-6 reserves space for mobile bottom nav (hidden on md+)
        */}
        <main
          id="main-content"
          className="flex-1 p-4 md:p-6 overflow-y-auto pb-24 md:pb-6"
        >
          <Outlet />
        </main>

        {/* Footer — desktop only, sits below scrollable content */}
        <div className="hidden md:block">
          <Footer />
        </div>
      </div>

      {/* Mobile bottom navigation — fixed, z-50, safe-area aware */}
      <MobileNav />

    </div>
  );
}