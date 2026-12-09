import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BarChart3, Briefcase, Building2, ClipboardList, Droplets, LayoutTemplate, Wrench } from 'lucide-react';
import { WorkspaceLayout } from '../components/Layout';
import { useStore } from '../context/StoreContext';

export const DashboardPage: React.FC = () => {
  const {
    user,
    villages,
    villageSettings,
    issues,
    jobVacancies,
    bloodDonors,
    serviceBookings,
    t
  } = useStore();

  const myVillage = villages.find(v => v.id === user?.village_id) || villages[0];
  const myVillageSettings = villageSettings.find(s => s.village_id === myVillage?.id);
  const isAdmin = user?.role === 'platform_admin' || user?.role === 'village_admin';

  const openIssues = issues.filter(i =>
    i.status !== 'Resolved' && (user?.role === 'village_admin' ? i.village_id === user.village_id : true)
  ).length;

  const approvedJobs = jobVacancies.filter(j => j.status === 'approved').length;
  const activeDonors = bloodDonors.filter(d => d.availability && d.consent_settings && d.status === 'approved').length;
  const publishedSites = villageSettings.filter(s => s.is_published).length;

  return (
    <WorkspaceLayout title={t('home')}>
      <div className="space-y-8">
        <div className="pb-6 border-b border-slate-200 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome back, {user?.full_name}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {myVillage
                ? `Active Village Scope: ${myVillage.name} (${myVillage.district})`
                : 'Platform-wide governance across all registered villages.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {myVillage && (
              <Link
                to={`/village/${myVillage.slug}${isAdmin ? '?preview=1' : ''}`}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
              >
                <span>{t('viewPublicSite')}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/builder"
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 whitespace-nowrap"
              >
                <LayoutTemplate className="w-4 h-4" />
                <span>Open Website Builder</span>
              </Link>
            )}
          </div>
        </div>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs font-medium text-slate-500">Published Village Sites</div>
            <div className="mt-2 text-2xl font-bold text-slate-900 font-mono-num">
              {publishedSites} / {villages.length}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {myVillageSettings?.is_published ? `${myVillage?.name} is live` : 'Draft portals available'}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs font-medium text-slate-500">Open Community Issues</div>
            <div className="mt-2 text-2xl font-bold text-slate-900 font-mono-num">{openIssues}</div>
            <div className="mt-1 text-xs text-slate-500">Submitted or in progress</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs font-medium text-slate-500">Approved Job Openings</div>
            <div className="mt-2 text-2xl font-bold text-slate-900 font-mono-num">{approvedJobs}</div>
            <div className="mt-1 text-xs text-slate-500">Open for applications</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs font-medium text-slate-500">Available Blood Donors</div>
            <div className="mt-2 text-2xl font-bold text-slate-900 font-mono-num">{activeDonors}</div>
            <div className="mt-1 text-xs text-slate-500">Opt-in consent verified</div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Quick Actions by Role</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link to="/directory" className="bg-white border border-slate-200 rounded-xl p-5 hover:border-emerald-600 transition-colors">
              <Building2 className="w-5 h-5 text-emerald-700 mb-3" />
              <div className="text-sm font-semibold text-slate-900">{t('directory')}</div>
              <p className="text-xs text-slate-500 mt-1">Browse all registered villages and open their public websites.</p>
            </Link>

            <Link to="/workflows/issues" className="bg-white border border-slate-200 rounded-xl p-5 hover:border-emerald-600 transition-colors">
              <ClipboardList className="w-5 h-5 text-emerald-700 mb-3" />
              <div className="text-sm font-semibold text-slate-900">{t('issues')}</div>
              <p className="text-xs text-slate-500 mt-1">Report road, water, or lighting issues and track resolution status.</p>
            </Link>

            <Link to="/workflows/blood-requests" className="bg-white border border-slate-200 rounded-xl p-5 hover:border-emerald-600 transition-colors">
              <Droplets className="w-5 h-5 text-emerald-700 mb-3" />
              <div className="text-sm font-semibold text-slate-900">{t('bloodRequests')}</div>
              <p className="text-xs text-slate-500 mt-1">Request urgent blood support or manage your donor consent status.</p>
            </Link>

            <Link to="/workflows/applications" className="bg-white border border-slate-200 rounded-xl p-5 hover:border-emerald-600 transition-colors">
              <Briefcase className="w-5 h-5 text-emerald-700 mb-3" />
              <div className="text-sm font-semibold text-slate-900">{t('jobApplications')}</div>
              <p className="text-xs text-slate-500 mt-1">Apply to local openings or shortlist and select applicants.</p>
            </Link>

            <Link to="/workflows/bookings" className="bg-white border border-slate-200 rounded-xl p-5 hover:border-emerald-600 transition-colors">
              <Wrench className="w-5 h-5 text-emerald-700 mb-3" />
              <div className="text-sm font-semibold text-slate-900">{t('serviceBookings')}</div>
              <p className="text-xs text-slate-500 mt-1">
                Book local technicians or manage {serviceBookings.length} active bookings.
              </p>
            </Link>

            {isAdmin && (
              <Link to="/analytics" className="bg-white border border-slate-200 rounded-xl p-5 hover:border-emerald-600 transition-colors">
                <BarChart3 className="w-5 h-5 text-emerald-700 mb-3" />
                <div className="text-sm font-semibold text-slate-900">{t('analytics')}</div>
                <p className="text-xs text-slate-500 mt-1">Review active listings, complaint resolution, and civic engagement.</p>
              </Link>
            )}
          </div>
        </section>
      </div>
    </WorkspaceLayout>
  );
};
