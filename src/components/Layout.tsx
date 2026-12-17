import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  Bus,
  ChevronDown,
  ClipboardList,
  Droplets,
  Globe,
  Home,
  LayoutTemplate,
  LogOut,
  Megaphone,
  Menu,
  ShieldCheck,
  Store,
  Wrench,
  X
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface WorkspaceLayoutProps {
  title: string;
  children: React.ReactNode;
}

export const WorkspaceLayout: React.FC<WorkspaceLayoutProps> = ({ title, children }) => {
  const {
    user,
    signOut,
    language,
    toggleLanguage,
    t,
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead
  } = useStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const [servicesOpen, setServicesOpen] = useState(
    () => location.pathname.startsWith('/modules') || !location.pathname.startsWith('/workflows')
  );
  const [requestsOpen, setRequestsOpen] = useState(
    () => location.pathname.startsWith('/workflows') || !location.pathname.startsWith('/modules')
  );

  const isAdmin = user?.role === 'platform_admin' || user?.role === 'village_admin';
  const isPlatformAdmin = user?.role === 'platform_admin';

  const roleDisplay =
    user?.role === 'platform_admin'
      ? t('rolePlatformAdmin')
      : user?.role === 'village_admin'
      ? t('roleVillageAdmin')
      : user?.role === 'service_provider'
      ? t('roleServiceProvider')
      : t('roleResident');

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-[#EEF5F0] text-[#14532D] font-semibold'
        : 'text-[#556157] hover:bg-[#F2F4EE] hover:text-[#18201A]'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#E2E4DC] shrink-0">
        <Link to="/" className="flex items-center gap-2.5 font-semibold text-[#18201A] whitespace-nowrap min-w-0">
          <span className="w-7 h-7 rounded-md bg-[#14532D] text-white flex items-center justify-center text-xs font-bold shrink-0">
            SV
          </span>
          <span className="font-display text-base font-semibold truncate">{t('brand')}</span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-[#556157] hover:text-[#18201A]"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Workspace navigation">
        {/* Group 1: Overview & Portals */}
        <div>
          <div className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#78857A]">
            Overview &amp; Portals
          </div>
          <div className="space-y-0.5">
            <NavLink to="/dashboard" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
              <Home className="w-4 h-4 shrink-0" />
              <span>{t('home')}</span>
            </NavLink>
            <NavLink to="/directory" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
              <Building2 className="w-4 h-4 shrink-0" />
              <span>{t('directory')}</span>
            </NavLink>
            {isAdmin && (
              <NavLink to="/builder" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
                <LayoutTemplate className="w-4 h-4 shrink-0" />
                <span>{t('builder')}</span>
              </NavLink>
            )}
          </div>
        </div>

        {/* Group 2: Village Services (5 Core Modules) */}
        <div>
          <button
            type="button"
            onClick={() => setServicesOpen(prev => !prev)}
            className="w-full px-3 mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[#78857A] hover:text-[#18201A] cursor-pointer"
          >
            <span>{t('modules')}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-150 ${servicesOpen ? 'rotate-0' : '-rotate-90'}`}
            />
          </button>
          {servicesOpen && (
            <div className="space-y-0.5">
              <NavLink to="/modules/bus-routes" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
                <Bus className="w-4 h-4 shrink-0" />
                <span>{t('busRoutes')}</span>
              </NavLink>
              <NavLink to="/modules/workers" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
                <Wrench className="w-4 h-4 shrink-0" />
                <span>{t('workers')}</span>
              </NavLink>
              <NavLink to="/modules/announcements" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
                <Megaphone className="w-4 h-4 shrink-0" />
                <span>{t('announcements')}</span>
              </NavLink>
              <NavLink to="/modules/jobs" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
                <Briefcase className="w-4 h-4 shrink-0" />
                <span>{t('jobs')}</span>
              </NavLink>
              <NavLink to="/modules/blood-donors" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
                <Droplets className="w-4 h-4 shrink-0" />
                <span>{t('bloodDonors')}</span>
              </NavLink>
              <NavLink to="/modules/shops" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
                <Store className="w-4 h-4 shrink-0" />
                <span>{t('shops')}</span>
              </NavLink>
            </div>
          )}
        </div>

        {/* Group 3: Community Requests (4 Dynamic Workflows) */}
        <div>
          <button
            type="button"
            onClick={() => setRequestsOpen(prev => !prev)}
            className="w-full px-3 mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[#78857A] hover:text-[#18201A] cursor-pointer"
          >
            <span>{t('workflows')}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-150 ${requestsOpen ? 'rotate-0' : '-rotate-90'}`}
            />
          </button>
          {requestsOpen && (
            <div className="space-y-0.5">
              <NavLink to="/workflows/issues" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
                <ClipboardList className="w-4 h-4 shrink-0" />
                <span>{t('issues')}</span>
              </NavLink>
              <NavLink to="/workflows/blood-requests" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
                <Droplets className="w-4 h-4 shrink-0" />
                <span>{t('bloodRequests')}</span>
              </NavLink>
              <NavLink to="/workflows/applications" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
                <Briefcase className="w-4 h-4 shrink-0" />
                <span>{t('jobApplications')}</span>
              </NavLink>
              <NavLink to="/workflows/bookings" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
                <Wrench className="w-4 h-4 shrink-0" />
                <span>{t('serviceBookings')}</span>
              </NavLink>
            </div>
          )}
        </div>

        {/* Group 4: Insights & Governance */}
        <div>
          <div className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#78857A]">
            Insights &amp; Governance
          </div>
          <div className="space-y-0.5">
            <NavLink to="/notifications" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
              <Bell className="w-4 h-4 shrink-0" />
              <span>{t('notifications')}</span>
            </NavLink>
            {isAdmin && (
              <NavLink to="/analytics" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
                <BarChart3 className="w-4 h-4 shrink-0" />
                <span>{t('analytics')}</span>
              </NavLink>
            )}
            {isPlatformAdmin && (
              <NavLink to="/admin" className={navLinkClass} onClick={() => setDrawerOpen(false)}>
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{t('admin')}</span>
              </NavLink>
            )}
          </div>
        </div>
      </nav>

      <div className="p-4 border-t border-[#E2E4DC] text-xs text-[#556157]">
        {user ? <div className="truncate font-semibold text-[#18201A]">{user.full_name}</div> : null}
        <div className="mt-0.5">{user ? roleDisplay : 'Visitor'}</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F9FAF8] text-[#18201A]">
      {drawerOpen && (
        <div
          className="fixed inset-0 bg-[#18201A]/40 z-30 lg:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-white border-r border-[#E2E4DC] transition-transform duration-200 ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {sidebarContent}
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-[#E2E4DC] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E2E4DC] text-[#334036] hover:bg-[#F2F4EE]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-[#556157] truncate">
              <Link to="/dashboard" className="hover:text-[#14532D] hidden sm:inline whitespace-nowrap">
                {t('brand')}
              </Link>
              <span className="hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-[#18201A] truncate">{title}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#334036] hover:bg-[#F2F4EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Switch English / Malayalam"
            >
              <Globe className="w-3.5 h-3.5 text-[#14532D]" />
              <span>{language === 'en' ? 'EN · മലയാളം' : 'ML · English'}</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setBellOpen(prev => !prev)}
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E2E4DC] bg-white text-[#334036] hover:bg-[#F2F4EE] transition-colors cursor-pointer"
                aria-label="Open notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-md bg-[#14532D] text-white text-[10px] font-mono-num font-semibold flex items-center justify-center">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#E2E4DC] rounded-xl shadow-lg z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#E2E4DC] flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#18201A]">
                      {t('notifications')} ({unreadNotificationsCount} {t('unreadCount')})
                    </span>
                    {unreadNotificationsCount > 0 && (
                      <button
                        type="button"
                        onClick={() => void markAllNotificationsRead()}
                        className="text-xs font-medium text-[#14532D] hover:underline cursor-pointer"
                      >
                        {t('markAllRead')}
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#E2E4DC]">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#556157]">No notifications yet.</div>
                    ) : (
                      notifications.slice(0, 6).map(n => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => void markNotificationRead(n.id)}
                          className={`w-full text-left px-4 py-3 hover:bg-[#F9FAF8] transition-colors cursor-pointer ${
                            n.read_status ? 'opacity-70' : 'bg-[#EEF5F0]/55'
                          }`}
                        >
                          <div className="text-xs text-[#18201A] font-medium">{n.message}</div>
                          <div className="mt-1 text-[11px] text-[#556157] font-mono-num">
                            {n.read_status ? 'Read' : 'Unread'} · {new Date(n.timestamp).toLocaleString()}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="px-4 py-2.5 border-t border-[#E2E4DC] bg-[#F9FAF8]">
                    <Link
                      to="/notifications"
                      onClick={() => setBellOpen(false)}
                      className="text-xs font-semibold text-[#14532D] hover:underline"
                    >
                      View all notifications &rarr;
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                void signOut();
                navigate('/login');
              }}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#334036] hover:bg-[#F2F4EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('signOut')}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-8">
          {children}
        </main>
      </div>
    </div>
  );
};
