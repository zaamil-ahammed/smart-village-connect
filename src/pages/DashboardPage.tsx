import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Building2,
  ClipboardList,
  Droplets,
  LayoutTemplate,
  Store,
  Wrench
} from 'lucide-react';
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
  const activeDonors = bloodDonors.filter(
    d => d.availability && d.consent_settings && d.status === 'approved'
  ).length;
  const publishedSites = villageSettings.filter(s => s.is_published).length;

  return (
    <WorkspaceLayout title={t('home')}>
      <div className="space-y-8">
        <div className="pb-6 border-b border-[#E2E4DC] flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#18201A]">
              Welcome back, {user?.full_name}
            </h1>
            <p className="text-sm text-[#556157] mt-1">
              {myVillage
                ? `Village Portal: ${myVillage.name} (${myVillage.district} District)`
                : 'Overview across all registered villages and civic portals.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {myVillage && (
              <Link
                to={`/village/${myVillage.slug}`}
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg border border-[#E2E4DC] bg-white text-sm font-semibold text-[#18201A] hover:bg-[#F2F4EE] whitespace-nowrap"
              >
                <span>{t('viewPublicSite')}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/builder"
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-[#14532D] text-white text-sm font-semibold hover:bg-[#0F3F22] whitespace-nowrap"
              >
                <LayoutTemplate className="w-4 h-4" />
                <span>Open Website Studio</span>
              </Link>
            )}
          </div>
        </div>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E2E4DC] rounded-xl p-5">
            <div className="text-xs font-medium text-[#556157]">Live Village Portals</div>
            <div className="mt-2 text-2xl font-bold text-[#18201A] font-mono-num">
              {publishedSites} / {villages.length}
            </div>
            <div className="mt-1 text-xs text-[#556157]">
              {myVillageSettings?.is_published ? `${myVillage?.name} is live` : 'Draft portals in setup'}
            </div>
          </div>

          <div className="bg-white border border-[#E2E4DC] rounded-xl p-5">
            <div className="text-xs font-medium text-[#556157]">Open Community Issues</div>
            <div className="mt-2 text-2xl font-bold text-[#18201A] font-mono-num">{openIssues}</div>
            <div className="mt-1 text-xs text-[#556157]">Submitted or in progress</div>
          </div>

          <div className="bg-white border border-[#E2E4DC] rounded-xl p-5">
            <div className="text-xs font-medium text-[#556157]">Open Job Vacancies</div>
            <div className="mt-2 text-2xl font-bold text-[#18201A] font-mono-num">{approvedJobs}</div>
            <div className="mt-1 text-xs text-[#556157]">Accepting local applicants</div>
          </div>

          <div className="bg-white border border-[#E2E4DC] rounded-xl p-5">
            <div className="text-xs font-medium text-[#556157]">Available Blood Donors</div>
            <div className="mt-2 text-2xl font-bold text-[#14532D] font-mono-num">{activeDonors}</div>
            <div className="mt-1 text-xs text-[#556157]">Verified consent opt-in</div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-bold text-[#18201A]">Community &amp; Portal Actions</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link to="/directory" className="bg-white border border-[#E2E4DC] rounded-xl p-5 hover:border-[#14532D] transition-colors">
              <Building2 className="w-5 h-5 text-[#14532D] mb-3" />
              <div className="text-sm font-semibold text-[#18201A]">{t('directory')}</div>
              <p className="text-xs text-[#556157] mt-1">Browse registered villages and visit their public websites.</p>
            </Link>

            <Link to="/workflows/issues" className="bg-white border border-[#E2E4DC] rounded-xl p-5 hover:border-[#14532D] transition-colors">
              <ClipboardList className="w-5 h-5 text-[#14532D] mb-3" />
              <div className="text-sm font-semibold text-[#18201A]">{t('issues')}</div>
              <p className="text-xs text-[#556157] mt-1">Report road, water, or streetlight issues and track progress.</p>
            </Link>

            <Link to="/workflows/blood-requests" className="bg-white border border-[#E2E4DC] rounded-xl p-5 hover:border-[#14532D] transition-colors">
              <Droplets className="w-5 h-5 text-[#A16207] mb-3" />
              <div className="text-sm font-semibold text-[#18201A]">{t('bloodRequests')}</div>
              <p className="text-xs text-[#556157] mt-1">Submit urgent blood requests or manage your donor availability.</p>
            </Link>

            <Link to="/workflows/applications" className="bg-white border border-[#E2E4DC] rounded-xl p-5 hover:border-[#14532D] transition-colors">
              <Briefcase className="w-5 h-5 text-[#14532D] mb-3" />
              <div className="text-sm font-semibold text-[#18201A]">{t('jobApplications')}</div>
              <p className="text-xs text-[#556157] mt-1">Apply to village openings or review candidate applications.</p>
            </Link>

            <Link to="/workflows/bookings" className="bg-white border border-[#E2E4DC] rounded-xl p-5 hover:border-[#14532D] transition-colors">
              <Wrench className="w-5 h-5 text-[#14532D] mb-3" />
              <div className="text-sm font-semibold text-[#18201A]">{t('serviceBookings')}</div>
              <p className="text-xs text-[#556157] mt-1">
                Book local tradespeople or coordinate {serviceBookings.length} scheduled visits.
              </p>
            </Link>

            <Link to="/modules/shops" className="bg-white border border-[#E2E4DC] rounded-xl p-5 hover:border-[#14532D] transition-colors">
              <Store className="w-5 h-5 text-[#14532D] mb-3" />
              <div className="text-sm font-semibold text-[#18201A]">{t('shops')}</div>
              <p className="text-xs text-[#556157] mt-1">Browse hotels, medical shops, grocery stores, and village essentials.</p>
            </Link>

            {isAdmin && (
              <Link to="/analytics" className="bg-white border border-[#E2E4DC] rounded-xl p-5 hover:border-[#14532D] transition-colors">
                <BarChart3 className="w-5 h-5 text-[#14532D] mb-3" />
                <div className="text-sm font-semibold text-[#18201A]">{t('analytics')}</div>
                <p className="text-xs text-[#556157] mt-1">Review active listings, issue resolution, and citizen engagement.</p>
              </Link>
            )}
          </div>
        </section>
      </div>
    </WorkspaceLayout>
  );
};
