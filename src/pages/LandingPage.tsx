import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Globe, LayoutTemplate, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const LandingPage: React.FC = () => {
  const { user, villages, villageSettings, language, toggleLanguage, t } = useStore();

  const publishedVillages = villages.filter(v =>
    villageSettings.find(s => s.village_id === v.id)?.is_published
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-slate-900 tracking-tight whitespace-nowrap shrink-0">
            <span className="w-7 h-7 rounded-md bg-emerald-700 text-white flex items-center justify-center text-xs font-bold shrink-0">
              SV
            </span>
            <span>{t('brand')}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600" aria-label="Primary">
            <Link to="/directory" className="hover:text-slate-900 whitespace-nowrap shrink-0">{t('directory')}</Link>
            <Link to="/modules/bus-routes" className="hover:text-slate-900 whitespace-nowrap shrink-0">{t('busRoutes')}</Link>
            <Link to="/modules/workers" className="hover:text-slate-900 whitespace-nowrap shrink-0">{t('workers')}</Link>
            <Link to="/modules/jobs" className="hover:text-slate-900 whitespace-nowrap shrink-0">{t('jobs')}</Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-700" />
              <span>{language === 'en' ? 'മലയാളം' : 'English'}</span>
            </button>
            <Link
              to={user ? '/dashboard' : '/login'}
              className="inline-flex items-center justify-center h-9 px-4 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 whitespace-nowrap shrink-0"
            >
              {user ? 'Open Workspace' : t('signIn')}
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16">
        <section className="grid lg:grid-cols-12 gap-10 items-start pb-12 border-b border-slate-200">
          <div className="lg:col-span-7 space-y-6">
            <div className="text-xs font-semibold text-emerald-700 tracking-wide">
              Multi-Village Website Builder &amp; Civic Operations
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] max-w-xl">
              One platform for every village website and public service.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Launch a customized village website in minutes, publish approved bus schedules, local tradespeople,
              announcements, job openings, and manage resident workflows from a single role-based workspace.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={user ? '/dashboard' : '/login'}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 whitespace-nowrap"
              >
                <span>{user ? 'Go to Workspace' : 'Sign In / Try Demo'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/directory"
                className="inline-flex items-center justify-center h-11 px-5 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-50 whitespace-nowrap"
              >
                Browse Village Directory
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Published Village Portals</h2>
              <p className="text-sm text-slate-500 mt-0.5">Visit live public village websites directly by URL slug.</p>
            </div>

            <div className="divide-y divide-slate-200">
              {publishedVillages.map(v => (
                <Link
                  key={v.id}
                  to={`/village/${v.slug}`}
                  className="py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">{v.name}</div>
                    <div className="text-xs text-slate-500 font-mono-num truncate">
                      {v.district} · /village/{v.slug}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700 shrink-0">Visit &rarr;</span>
                </Link>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-200 text-xs text-slate-500">
              Supports 4 roles: Platform Admin, Village Admin, Resident, and Service Provider.
            </div>
          </div>
        </section>

        <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <LayoutTemplate className="w-5 h-5 text-emerald-700" />
            <h3 className="text-base font-semibold text-slate-900">01. Dynamic Website Builder</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Pick from 3 village layouts, upload logos, customize accent colors, toggle homepage blocks, preview drafts, and publish to <span className="font-mono-num">/village/[slug]</span>.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <Building2 className="w-5 h-5 text-emerald-700" />
            <h3 className="text-base font-semibold text-slate-900">02. Approval-Gated Civic Modules</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Manage bus routes, skilled workers, announcements, job vacancies, and consent-verified blood donors with pending, approved, and unpublished controls.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <ShieldCheck className="w-5 h-5 text-emerald-700" />
            <h3 className="text-base font-semibold text-slate-900">03. Live Workflows &amp; Analytics</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Track issues, blood requests, job applications, and service bookings with instant status notifications, village analytics, and English/Malayalam switching.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};
