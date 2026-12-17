import React, { useMemo, useState } from 'react';
import { WorkspaceLayout } from '../components/Layout';
import { useStore } from '../context/StoreContext';

export const AnalyticsPage: React.FC = () => {
  const {
    user,
    villages,
    villageSettings,
    busRoutes,
    workers,
    announcements,
    jobVacancies,
    bloodDonors,
    issues,
    bloodRequests,
    jobApplications,
    serviceBookings,
    t
  } = useStore();

  const [scopeVillageId, setScopeVillageId] = useState(
    user?.role === 'village_admin' ? user.village_id || '' : ''
  );

  const filterByVillage = <T extends { village_id: string }>(arr: T[]) =>
    scopeVillageId ? arr.filter(x => x.village_id === scopeVillageId) : arr;

  const scopedIssues = filterByVillage(issues);
  const scopedJobs = filterByVillage(jobVacancies);
  const scopedApps = filterByVillage(jobApplications);
  const scopedBookings = filterByVillage(serviceBookings);
  const scopedBlood = filterByVillage(bloodRequests);

  const issueCounts = useMemo(() => {
    const submitted = scopedIssues.filter(i => i.status === 'Submitted').length;
    const progress = scopedIssues.filter(i => i.status === 'In Progress').length;
    const resolved = scopedIssues.filter(i => i.status === 'Resolved').length;
    const total = Math.max(1, scopedIssues.length);
    return { submitted, progress, resolved, total };
  }, [scopedIssues]);

  const activeListings =
    filterByVillage(busRoutes).filter(b => b.status === 'approved').length +
    filterByVillage(workers).filter(w => w.publication_status === 'approved').length +
    filterByVillage(announcements).filter(a => a.status === 'approved').length +
    scopedJobs.filter(j => j.status === 'approved').length +
    filterByVillage(bloodDonors).filter(d => d.status === 'approved').length;

  const totalParticipation =
    scopedIssues.length + scopedApps.length + scopedBookings.length + scopedBlood.length;

  return (
    <WorkspaceLayout title={t('analytics')}>
      <div className="space-y-8">
        <div className="pb-6 border-b border-[#E2E4DC] flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#18201A]">{t('analytics')}</h1>
            <p className="text-sm text-[#556157] mt-1">
              Operational counts across published portals, active civic listings, and community resolution rates.
            </p>
          </div>
          {user?.role === 'platform_admin' && (
            <select
              value={scopeVillageId}
              onChange={e => setScopeVillageId(e.target.value)}
              className="h-9 px-3 rounded-lg border border-[#D4D8CE] bg-white text-xs font-semibold text-[#18201A]"
              aria-label="Filter insights by village"
            >
              <option value="">All Villages ({villages.length})</option>
              {villages.map(v => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          )}
        </div>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E2E4DC] rounded-xl p-5">
            <div className="text-xs font-medium text-[#556157]">Published Portals</div>
            <div className="mt-2 text-2xl font-bold text-[#18201A] font-mono-num">
              {villageSettings.filter(s => s.is_published && (!scopeVillageId || s.village_id === scopeVillageId)).length}
            </div>
            <div className="mt-1 text-xs text-[#556157]">Live public websites</div>
          </div>

          <div className="bg-white border border-[#E2E4DC] rounded-xl p-5">
            <div className="text-xs font-medium text-[#556157]">Active Service Listings</div>
            <div className="mt-2 text-2xl font-bold text-[#18201A] font-mono-num">{activeListings}</div>
            <div className="mt-1 text-xs text-[#556157]">Routes, workers, notices, jobs, donors</div>
          </div>

          <div className="bg-white border border-[#E2E4DC] rounded-xl p-5">
            <div className="text-xs font-medium text-[#556157]">Issue Resolution Rate</div>
            <div className="mt-2 text-2xl font-bold text-[#14532D] font-mono-num">
              {scopedIssues.length === 0 ? '0%' : `${Math.round((issueCounts.resolved / scopedIssues.length) * 100)}%`}
            </div>
            <div className="mt-1 text-xs text-[#556157] font-mono-num">
              {issueCounts.resolved} of {scopedIssues.length} resolved
            </div>
          </div>

          <div className="bg-white border border-[#E2E4DC] rounded-xl p-5">
            <div className="text-xs font-medium text-[#556157]">Citizen Participation</div>
            <div className="mt-2 text-2xl font-bold text-[#18201A] font-mono-num">{totalParticipation}</div>
            <div className="mt-1 text-xs text-[#556157]">Submitted community requests</div>
          </div>
        </section>

        <section className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E2E4DC] rounded-xl p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#18201A] pb-3 border-b border-[#E2E4DC]">
              Community Issue Breakdown
            </h2>
            {[
              { label: 'Submitted', count: issueCounts.submitted, bar: 'bg-[#1D4ED8]' },
              { label: 'In Progress', count: issueCounts.progress, bar: 'bg-[#A16207]' },
              { label: 'Resolved', count: issueCounts.resolved, bar: 'bg-[#14532D]' }
            ].map(row => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#334036]">{row.label}</span>
                  <span className="font-mono-num text-[#18201A]">{row.count}</span>
                </div>
                <div className="h-2.5 w-full bg-[#F2F4EE] rounded-sm overflow-hidden">
                  <div
                    className={`h-full rounded-sm ${row.bar}`}
                    style={{ width: `${Math.round((row.count / issueCounts.total) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#E2E4DC] rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#18201A] pb-3 border-b border-[#E2E4DC]">
              Citizen Request Summary
            </h2>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E4DC] text-xs font-semibold text-[#556157]">
                  <th className="py-2">Category</th>
                  <th className="py-2 text-right">Records</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E4DC] text-sm">
                <tr>
                  <td className="py-2.5 text-[#334036]">Community Issues</td>
                  <td className="py-2.5 text-right font-mono-num font-semibold text-[#18201A]">{scopedIssues.length}</td>
                </tr>
                <tr>
                  <td className="py-2.5 text-[#334036]">Blood Requests</td>
                  <td className="py-2.5 text-right font-mono-num font-semibold text-[#18201A]">{scopedBlood.length}</td>
                </tr>
                <tr>
                  <td className="py-2.5 text-[#334036]">Job Applications</td>
                  <td className="py-2.5 text-right font-mono-num font-semibold text-[#18201A]">{scopedApps.length}</td>
                </tr>
                <tr>
                  <td className="py-2.5 text-[#334036]">Service Bookings</td>
                  <td className="py-2.5 text-right font-mono-num font-semibold text-[#18201A]">{scopedBookings.length}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </WorkspaceLayout>
  );
};
