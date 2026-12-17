import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Droplets, ShieldAlert, ShieldCheck, UserPlus, X } from 'lucide-react';
import { WorkspaceLayout } from '../components/Layout';
import { useStore } from '../context/StoreContext';
import { slugify } from '../lib/supabase';

type AdminTab = 'villages' | 'admins' | 'emergency-blood';

export const PlatformAdminPage: React.FC = () => {
  const {
    villages,
    villageRequests,
    villageSettings,
    profiles,
    bloodRequests,
    bloodDonors,
    createVillage,
    reviewVillageRequest,
    appointVillageAdmin,
    toggleAdminSuspension,
    reviewEmergencyBloodRequest,
    t
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('villages');

  // Create Village form
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [district, setDistrict] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Appoint Village Admin form
  const eligibleUsers = useMemo(
    () => profiles.filter(p => p.role !== 'platform_admin'),
    [profiles]
  );
  const [selectedProfileId, setSelectedProfileId] = useState(eligibleUsers[0]?.id || '');
  const [assignVillageId, setAssignVillageId] = useState(villages[0]?.id || '');

  // Emergency blood donor selection per request
  const [selectedDonorsByReq, setSelectedDonorsByReq] = useState<Record<string, string[]>>({});

  const pendingVillageRequestsCount = villageRequests.filter(r => r.status === 'Pending').length;
  const emergencyRequests = useMemo(
    () => bloodRequests.filter(r => r.is_emergency || (r.emergency_status && r.emergency_status !== 'None')),
    [bloodRequests]
  );
  const pendingEmergencyCount = emergencyRequests.filter(
    r => r.emergency_status === 'Pending Review'
  ).length;

  const liveCount = villages.filter(
    v => villageSettings.find(s => s.village_id === v.id)?.is_published
  ).length;

  const villageName = (id: string | null) =>
    villages.find(v => v.id === id)?.name || 'Unassigned';

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await createVillage({ name, slug, district, description });
    if (!res.ok) {
      setError(res.error || 'Could not register village.');
      return;
    }
    setName('');
    setSlug('');
    setSlugTouched(false);
    setDistrict('');
    setDescription('');
  };

  const handleAppoint = async (e: React.FormEvent) => {
    e.preventDefault();
    const pid = selectedProfileId || eligibleUsers[0]?.id;
    const vid = assignVillageId || villages[0]?.id;
    if (!pid || !vid) return;
    await appointVillageAdmin(pid, vid);
  };

  const toggleDonorSelection = (reqId: string, donorId: string) => {
    setSelectedDonorsByReq(prev => {
      const current = prev[reqId] || [];
      const exists = current.includes(donorId);
      return {
        ...prev,
        [reqId]: exists ? current.filter(id => id !== donorId) : [...current, donorId]
      };
    });
  };

  return (
    <WorkspaceLayout title={t('admin')}>
      <div className="space-y-6">
        <div className="pb-6 border-b border-[#E2E4DC] flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#18201A]">{t('admin')}</h1>
            <p className="text-sm text-[#556157] mt-1">
              Manage village portals, appoint or oversee Village Administrators, and coordinate emergency blood support.
            </p>
          </div>
          <div className="text-xs font-mono-num text-[#556157]">
            <strong className="text-[#18201A]">{liveCount}</strong> live ·{' '}
            <strong className="text-[#18201A]">{villages.length}</strong> registered
          </div>
        </div>

        {/* Platform Owner Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('villages')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              activeTab === 'villages'
                ? 'bg-[#14532D] text-white border-[#14532D]'
                : 'bg-white text-[#334036] border-[#E2E4DC] hover:bg-[#F2F4EE]'
            }`}
          >
            Villages &amp; Requests
            {pendingVillageRequestsCount > 0 ? ` (${pendingVillageRequestsCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('admins')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              activeTab === 'admins'
                ? 'bg-[#14532D] text-white border-[#14532D]'
                : 'bg-white text-[#334036] border-[#E2E4DC] hover:bg-[#F2F4EE]'
            }`}
          >
            Village Admins
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('emergency-blood')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              activeTab === 'emergency-blood'
                ? 'bg-[#14532D] text-white border-[#14532D]'
                : 'bg-white text-[#334036] border-[#E2E4DC] hover:bg-[#F2F4EE]'
            }`}
          >
            Emergency Blood Support
            {pendingEmergencyCount > 0 ? ` (${pendingEmergencyCount})` : ''}
          </button>
        </div>

        {/* Tab 1: Villages & Incoming Village Requests */}
        {activeTab === 'villages' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleCreate} className="lg:col-span-5 bg-white border border-[#E2E4DC] rounded-xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#18201A] pb-3 border-b border-[#E2E4DC]">
                {t('createVillage')}
              </h2>

              <div>
                <label className="block text-xs font-semibold text-[#334036] mb-1.5">Village Name</label>
                <input
                  required
                  value={name}
                  onChange={e => {
                    const val = e.target.value;
                    setName(val);
                    if (!slugTouched) setSlug(slugify(val));
                  }}
                  placeholder="e.g. Lakeside"
                  className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs text-[#18201A] focus:outline-none focus:border-[#14532D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334036] mb-1.5">Web Address</label>
                <div className="flex items-center rounded-lg border border-[#D4D8CE] overflow-hidden focus-within:border-[#14532D]">
                  <span className="px-2.5 h-9 inline-flex items-center bg-[#F2F4EE] border-r border-[#D4D8CE] text-xs font-mono-num text-[#556157]">
                    /village/
                  </span>
                  <input
                    required
                    value={slug}
                    onChange={e => {
                      setSlugTouched(true);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="lakeside"
                    className="flex-1 h-9 px-3 text-xs font-mono-num text-[#18201A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334036] mb-1.5">District</label>
                <input
                  required
                  value={district}
                  onChange={e => setDistrict(e.target.value)}
                  placeholder="e.g. Kottayam"
                  className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs text-[#18201A] focus:outline-none focus:border-[#14532D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334036] mb-1.5">Community Profile</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Brief introduction to the village and its wards…"
                  className="w-full p-2.5 rounded-lg border border-[#D4D8CE] text-xs text-[#18201A] focus:outline-none focus:border-[#14532D]"
                />
              </div>

              {error && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full h-9 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] transition-colors cursor-pointer"
              >
                {t('createVillage')}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-6">
              {/* Public New Village Requests */}
              <div className="bg-white border border-[#E2E4DC] rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2E4DC] flex items-center justify-between gap-4">
                  <h2 className="text-lg font-bold text-[#18201A]">New Village Requests</h2>
                  <span className="text-xs font-mono-num text-[#556157]">
                    {pendingVillageRequestsCount} pending
                  </span>
                </div>
                {villageRequests.length === 0 ? (
                  <div className="p-6 text-sm text-[#556157]">No village portal requests submitted yet.</div>
                ) : (
                  <div className="divide-y divide-[#E2E4DC]">
                    {villageRequests.map(req => (
                      <div key={req.id} className="p-5 flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1 flex-1 min-w-[220px]">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[#18201A]">
                              {req.village_name} ({req.district})
                            </span>
                            <span
                              className={`text-xs font-semibold ${
                                req.status === 'Approved'
                                  ? 'text-[#14532D]'
                                  : req.status === 'Declined'
                                  ? 'text-[#B91C1C]'
                                  : 'text-[#A16207]'
                              }`}
                            >
                              {req.status}
                            </span>
                          </div>
                          <div className="text-xs text-[#556157] font-mono-num">
                            Requested by {req.requester_name} · {req.requester_contact}
                          </div>
                          {req.reason && <p className="text-xs text-[#334036] pt-1">{req.reason}</p>}
                        </div>

                        {req.status === 'Pending' && (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => void reviewVillageRequest(req.id, 'Approved')}
                              className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve &amp; Register</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void reviewVillageRequest(req.id, 'Declined')}
                              className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#556157] hover:bg-[#F2F4EE] cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Decline</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Registered Villages Table */}
              <div className="bg-white border border-[#E2E4DC] rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2E4DC]">
                  <h2 className="text-lg font-bold text-[#18201A]">Registered Villages</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F9FAF8] border-b border-[#E2E4DC] text-xs font-semibold text-[#556157]">
                        <th className="py-3 px-4">Village</th>
                        <th className="py-3 px-4">Web Address</th>
                        <th className="py-3 px-4">District</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Portal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E4DC] text-sm">
                      {villages.map(v => {
                        const pub = villageSettings.find(s => s.village_id === v.id)?.is_published;
                        return (
                          <tr key={v.id} className="hover:bg-[#F9FAF8]">
                            <td className="py-3 px-4 font-semibold text-[#18201A]">{v.name}</td>
                            <td className="py-3 px-4 font-mono-num text-xs text-[#556157]">/village/{v.slug}</td>
                            <td className="py-3 px-4 text-[#556157]">{v.district}</td>
                            <td className={`py-3 px-4 text-xs font-semibold ${pub ? 'text-[#14532D]' : 'text-[#A16207]'}`}>
                              {pub ? t('published') : t('draft')}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <Link
                                to={`/village/${v.slug}`}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] hover:underline"
                              >
                                <span>Open</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Appoint & Oversee Village Admins (DFD 2.2 & 2.3) */}
        {activeTab === 'admins' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleAppoint} className="lg:col-span-4 bg-white border border-[#E2E4DC] rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-[#E2E4DC]">
                <UserPlus className="w-4 h-4 text-[#14532D]" />
                <h2 className="text-lg font-bold text-[#18201A]">Appoint Village Admin</h2>
              </div>
              <p className="text-xs text-[#556157]">
                Promote a registered resident or provider to manage a village&apos;s portal and community approvals.
              </p>

              <div>
                <label className="block text-xs font-semibold text-[#334036] mb-1.5">Select User Profile</label>
                <select
                  value={selectedProfileId || eligibleUsers[0]?.id || ''}
                  onChange={e => setSelectedProfileId(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#D4D8CE] text-xs bg-white"
                >
                  {eligibleUsers.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.full_name} ({p.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334036] mb-1.5">Assign Village</label>
                <select
                  value={assignVillageId || villages[0]?.id || ''}
                  onChange={e => setAssignVillageId(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#D4D8CE] text-xs bg-white"
                >
                  {villages.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.district})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full h-9 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] transition-colors cursor-pointer"
              >
                Appoint as Village Admin
              </button>
            </form>

            <div className="lg:col-span-8 bg-white border border-[#E2E4DC] rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E2E4DC]">
                <h2 className="text-lg font-bold text-[#18201A]">Administrator &amp; Account Oversight</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F9FAF8] border-b border-[#E2E4DC] text-xs font-semibold text-[#556157]">
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Village</th>
                      <th className="py-3 px-4">Access</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E4DC] text-sm">
                    {eligibleUsers.map(p => (
                      <tr key={p.id} className="hover:bg-[#F9FAF8]">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#18201A]">{p.full_name}</div>
                          <div className="text-xs font-mono-num text-[#556157]">{p.email}</div>
                        </td>
                        <td className="py-3 px-4 text-xs font-semibold text-[#334036] capitalize">
                          {p.role.replace('_', ' ')}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#556157]">{villageName(p.village_id)}</td>
                        <td
                          className={`py-3 px-4 text-xs font-semibold ${
                            p.is_suspended ? 'text-[#B91C1C]' : 'text-[#14532D]'
                          }`}
                        >
                          {p.is_suspended ? 'Suspended' : 'Active'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {p.role === 'village_admin' ? (
                            <button
                              type="button"
                              onClick={() => void toggleAdminSuspension(p.id, !p.is_suspended)}
                              className={`inline-flex items-center gap-1 h-8 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                                p.is_suspended
                                  ? 'border-[#14532D] bg-[#EEF5F0] text-[#14532D] hover:bg-[#E1EFE5]'
                                  : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                              }`}
                            >
                              {p.is_suspended ? (
                                <>
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  <span>Restore</span>
                                </>
                              ) : (
                                <>
                                  <ShieldAlert className="w-3.5 h-3.5" />
                                  <span>Suspend</span>
                                </>
                              )}
                            </button>
                          ) : (
                            <span className="text-xs text-[#78857A]">Member</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Cross-Village Emergency Blood Support (DFD 8.0) */}
        {activeTab === 'emergency-blood' && (
          <div className="space-y-4">
            {emergencyRequests.length === 0 ? (
              <div className="bg-white border border-[#E2E4DC] rounded-xl p-10 text-center text-sm text-[#556157]">
                No cross-village emergency blood requests have been escalated yet.
              </div>
            ) : (
              emergencyRequests.map(req => {
                const matchingDonors = bloodDonors.filter(
                  d =>
                    d.blood_group === req.blood_group &&
                    d.consent_settings &&
                    d.availability &&
                    d.status === 'approved'
                );
                const selectedForReq =
                  selectedDonorsByReq[req.id] ??
                  (req.shared_donor_ids?.length
                    ? req.shared_donor_ids
                    : matchingDonors.map(d => d.id));

                return (
                  <div key={req.id} className="bg-white border border-[#E2E4DC] rounded-xl p-6 space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E2E4DC]">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <Droplets className="w-4 h-4 text-[#A16207]" />
                          <span className="font-mono-num text-base font-bold text-[#14532D]">
                            {req.blood_group}
                          </span>
                          <span className="text-base font-bold text-[#18201A]">
                            {req.urgency} Emergency — {villageName(req.village_id)}
                          </span>
                        </div>
                        <div className="text-xs text-[#556157] font-mono-num">
                          Requested by {req.requester_name} · {new Date(req.created_at).toLocaleString()}
                        </div>
                        <p className="text-sm text-[#334036] pt-1">{req.notes}</p>
                      </div>

                      <div className="text-xs font-semibold">
                        <span
                          className={
                            req.emergency_status === 'Approved'
                              ? 'text-[#14532D]'
                              : req.emergency_status === 'Rejected'
                              ? 'text-[#B91C1C]'
                              : 'text-[#A16207]'
                          }
                        >
                          {req.emergency_status || 'Pending Review'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[#556157]">
                        Opted-In Matching Donors Across All Villages ({matchingDonors.length})
                      </div>

                      {matchingDonors.length === 0 ? (
                        <p className="text-xs text-[#556157]">
                          No opted-in {req.blood_group} donors currently marked available.
                        </p>
                      ) : (
                        <div className="grid sm:grid-cols-2 gap-3">
                          {matchingDonors.map(d => {
                            const checked = selectedForReq.includes(d.id);
                            return (
                              <label
                                key={d.id}
                                className={`p-3.5 rounded-lg border flex items-start gap-3 cursor-pointer transition-colors ${
                                  checked
                                    ? 'border-[#14532D] bg-[#EEF5F0]/60'
                                    : 'border-[#E2E4DC] bg-[#F9FAF8]'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleDonorSelection(req.id, d.id)}
                                  className="mt-0.5 accent-[#14532D]"
                                />
                                <div className="min-w-0 text-xs">
                                  <div className="font-semibold text-[#18201A]">
                                    {d.name} · <span className="font-mono-num text-[#14532D]">{d.blood_group}</span>
                                  </div>
                                  <div className="text-[#556157] mt-0.5">
                                    {villageName(d.village_id)} · {d.location}
                                  </div>
                                  <div className="font-mono-num font-semibold text-[#18201A] mt-1">
                                    {d.phone}
                                  </div>
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          void reviewEmergencyBloodRequest(req.id, 'Approved', selectedForReq)
                        }
                        className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve &amp; Share Selected Donor Details</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void reviewEmergencyBloodRequest(req.id, 'Rejected', [])}
                        className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#556157] hover:bg-[#F2F4EE] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Decline Escalation</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </WorkspaceLayout>
  );
};
