import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Building2,
  Bus,
  ClipboardList,
  Droplets,
  Globe,
  Home,
  LayoutTemplate,
  LogOut,
  Megaphone,
  Menu,
  ShieldCheck,
  Briefcase,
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
  const navigate = useNavigate();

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
        ? 'bg-emerald-50 text-emerald-800 font-semibold'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 shrink-0">
        <Link to="/dashboard" className="flex items-center gap-2.5 font-bold text-slate-900 tracking-tight whitespace-nowrap">
          <span className="w-7 h-7 rounded-md bg-emerald-700 text-white flex items-center justify-center text-xs font-bold shrink-0">
            SV
          </span>
          <span className="truncate">{t('brand')}</span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-900"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Workspace navigation">
        <div>
          <div className="px-3 mb-1.5 text-xs font-semibold text-slate-400">Workspace</div>
          <div className="space-y-1">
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

        <div>
          <div className="px-3 mb-1.5 text-xs font-semibold text-slate-400">{t('modules')}</div>
          <div className="space-y-1">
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
          </div>
        </div>

        <div>
          <div className="px-3 mb-1.5 text-xs font-semibold text-slate-400">{t('workflows')}</div>
          <div className="space-y-1">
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
        </div>

        <div>
          <div className="px-3 mb-1.5 text-xs font-semibold text-slate-400">Insights &amp; System</div>
          <div className="space-y-1">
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

      <div className="p-4 border-t border-slate-200 text-xs text-slate-500">
        {user ? (
          <div className="truncate font-medium text-slate-700">{user.full_name}</div>
        ) : null}
        <div>{user ? roleDisplay : 'Guest'}</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {drawerOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-30 lg:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-white border-r border-slate-200 transition-transform duration-200 ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {sidebarContent}
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-500 truncate">
              <Link to="/dashboard" className="hover:text-slate-900 hidden sm:inline whitespace-nowrap">
                {t('brand')}
              </Link>
              <span className="hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-slate-900 truncate">{title}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              title="Switch English / Malayalam"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-700" />
              <span>{language === 'en' ? 'EN · മലയാളം' : 'ML · English'}</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setBellOpen(prev => !prev)}
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
                aria-label="Open notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-700 text-white text-[10px] font-mono-num font-semibold flex items-center justify-center">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900">
                      {t('notifications')} ({unreadNotificationsCount} {t('unreadCount')})
                    </span>
                    {unreadNotificationsCount > 0 && (
                      <button
                        type="button"
                        onClick={() => void markAllNotificationsRead()}
                        className="text-xs font-medium text-emerald-700 hover:text-emerald-800 cursor-pointer"
                      >
                        {t('markAllRead')}
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500">No notifications yet.</div>
                    ) : (
                      notifications.slice(0, 6).map(n => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => void markNotificationRead(n.id)}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                            n.read_status ? 'opacity-70' : 'bg-emerald-50/40'
                          }`}
                        >
                          <div className="text-xs text-slate-900 font-medium">{n.message}</div>
                          <div className="mt-1 text-[11px] text-slate-500 font-mono-num">
                            {n.read_status ? 'Read' : 'Unread'} · {new Date(n.timestamp).toLocaleString()}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50">
                    <Link
                      to="/notifications"
                      onClick={() => setBellOpen(false)}
                      className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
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
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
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
