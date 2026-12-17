import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { WorkspaceLayout } from '../components/Layout';
import { useStore } from '../context/StoreContext';
import { sanitizeUrl } from '../lib/supabase';
import type {
  ApplicationStatus,
  BloodRequest,
  BloodRequestStatus,
  BookingStatus,
  IssueStatus
} from '../types';

type WorkflowSlug = 'issues' | 'blood-requests' | 'applications' | 'bookings';

function workflowBadgeColor(status: string): string {
  if (['Resolved', 'Fulfilled', 'Selected', 'Completed', 'Confirmed'].includes(status)) {
    return 'text-[#14532D]';
  }
  if (['In Progress', 'Matched', 'Shortlisted'].includes(status)) {
    return 'text-[#A16207]';
  }
  if (['Rejected', 'Cancelled'].includes(status)) {
    return 'text-[#B91C1C]';
  }
  return 'text-[#1D4ED8]';
}

export const WorkflowsPage: React.FC = () => {
  const { workflow } = useParams<{ workflow: WorkflowSlug }>();
  const activeTab: WorkflowSlug =
    workflow === 'blood-requests' || workflow === 'applications' || workflow === 'bookings'
      ? workflow
      : 'issues';

  const {
    user,
    villages,
    jobVacancies,
    workers,
    bloodDonors,
    issues,
    bloodRequests,
    jobApplications,
    serviceBookings,
    submitIssue,
    updateIssueStatus,
    submitBloodRequest,
    updateBloodRequestStatus,
    raiseEmergencyBloodRequest,
    respondToBloodRequest,
    applyForJob,
    updateApplicationStatus,
    bookService,
    updateBookingStatus,
    t
  } = useStore();

  const isAdmin = user?.role === 'platform_admin' || user?.role === 'village_admin';
  const isProvider = user?.role === 'service_provider';

  const defaultVillageId = user?.village_id || villages[0]?.id || '';

  const [issueVillageId, setIssueVillageId] = useState(defaultVillageId);
  const [issueTitle, setIssueTitle] = useState('');
  const [issueCategory, setIssueCategory] = useState('Road');
  const [issueDesc, setIssueDesc] = useState('');

  const [bloodVillageId, setBloodVillageId] = useState(defaultVillageId);
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [bloodUrgency, setBloodUrgency] = useState<BloodRequest['urgency']>('Urgent');
  const [bloodNotes, setBloodNotes] = useState('');

  const approvedJobs = useMemo(
    () => jobVacancies.filter(j => j.status === 'approved'),
    [jobVacancies]
  );
  const [appVacancyId, setAppVacancyId] = useState(approvedJobs[0]?.id || '');
  const [appResumeUrl, setAppResumeUrl] = useState('');
  const [appCoverNote, setAppCoverNote] = useState('');

  const approvedWorkers = useMemo(
    () => workers.filter(w => w.publication_status === 'approved'),
    [workers]
  );
  const [bookingWorkerId, setBookingWorkerId] = useState(approvedWorkers[0]?.id || '');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');

  const villageName = (id: string) => villages.find(v => v.id === id)?.name || 'Unknown';
  const canManageVillage = (vid: string) =>
    user?.role === 'platform_admin' || (user?.role === 'village_admin' && user.village_id === vid);

  const visibleIssues = useMemo(() => {
    if (user?.role === 'platform_admin') return issues;
    if (user?.role === 'village_admin') return issues.filter(i => i.village_id === user.village_id);
    return issues.filter(i => i.resident_id === user?.id);
  }, [issues, user]);

  const myDonor = useMemo(
    () => bloodDonors.find(d => d.user_id === user?.id && d.consent_settings),
    [bloodDonors, user]
  );

  const visibleBloodRequests = useMemo(() => {
    if (user?.role === 'platform_admin') return bloodRequests;
    if (user?.role === 'village_admin') return bloodRequests.filter(r => r.village_id === user.village_id);
    return bloodRequests.filter(
      r =>
        r.requester_id === user?.id ||
        (myDonor &&
          r.village_id === myDonor.village_id &&
          r.blood_group === myDonor.blood_group &&
          r.status !== 'Fulfilled')
    );
  }, [bloodRequests, user, myDonor]);

  const visibleApplications = useMemo(() => {
    if (user?.role === 'platform_admin') return jobApplications;
    if (user?.role === 'village_admin') return jobApplications.filter(a => a.village_id === user.village_id);
    return jobApplications.filter(a => a.applicant_id === user?.id);
  }, [jobApplications, user]);

  const visibleBookings = useMemo(() => {
    if (user?.role === 'platform_admin') return serviceBookings;
    if (user?.role === 'village_admin') return serviceBookings.filter(b => b.village_id === user.village_id);
    if (user?.role === 'service_provider') {
      const myWorkerIds = workers.filter(w => w.user_id === user.id).map(w => w.id);
      return serviceBookings.filter(b => myWorkerIds.includes(b.provider_id) || b.village_id === user.village_id);
    }
    return serviceBookings.filter(b => b.resident_id === user?.id);
  }, [serviceBookings, workers, user]);

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await submitIssue({
      village_id: issueVillageId || defaultVillageId,
      title: issueTitle,
      category: issueCategory,
      description: issueDesc
    });
    if (res.ok) {
      setIssueTitle('');
      setIssueDesc('');
    }
  };

  const handleBloodSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await submitBloodRequest({
      village_id: bloodVillageId || defaultVillageId,
      blood_group: bloodGroup,
      urgency: bloodUrgency,
      notes: bloodNotes
    });
    if (res.ok) setBloodNotes('');
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const job = approvedJobs.find(j => j.id === (appVacancyId || approvedJobs[0]?.id));
    if (!job) return;
    const res = await applyForJob({
      vacancy_id: job.id,
      village_id: job.village_id,
      resume_url: appResumeUrl,
      cover_note: appCoverNote
    });
    if (res.ok) {
      setAppResumeUrl('');
      setAppCoverNote('');
    }
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const worker = approvedWorkers.find(w => w.id === (bookingWorkerId || approvedWorkers[0]?.id));
    if (!worker) return;
    const res = await bookService({
      village_id: worker.village_id,
      provider_id: worker.id,
      service: worker.service,
      requested_time: bookingTime,
      notes: bookingNotes
    });
    if (res.ok) {
      setBookingTime('');
      setBookingNotes('');
    }
  };

  const tabTitles: Record<WorkflowSlug, string> = {
    issues: t('issues'),
    'blood-requests': t('bloodRequests'),
    applications: t('jobApplications'),
    bookings: t('serviceBookings')
  };

  return (
    <WorkspaceLayout title={tabTitles[activeTab]}>
      <div className="space-y-6">
        <div className="pb-6 border-b border-[#E2E4DC]">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#18201A]">{tabTitles[activeTab]}</h1>
          <p className="text-sm text-[#556157] mt-1">
            Submit community requests and track live updates from your village office or service provider.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['issues', t('issues')],
              ['blood-requests', t('bloodRequests')],
              ['applications', t('jobApplications')],
              ['bookings', t('serviceBookings')]
            ] as [WorkflowSlug, string][]
          ).map(([slug, label]) => (
            <Link
              key={slug}
              to={`/workflows/${slug}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors ${
                activeTab === slug
                  ? 'bg-[#14532D] text-white border-[#14532D]'
                  : 'bg-white text-[#334036] border-[#E2E4DC] hover:bg-[#F2F4EE]'
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left Form Panel */}
          <div className="lg:col-span-5 bg-white border border-[#E2E4DC] rounded-xl p-6">
            {activeTab === 'issues' && (
              <form onSubmit={handleIssueSubmit} className="space-y-4">
                <h2 className="text-lg font-bold text-[#18201A] pb-3 border-b border-[#E2E4DC]">
                  Report a Community Issue
                </h2>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Village</label>
                  <select
                    value={issueVillageId}
                    onChange={e => setIssueVillageId(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[#D4D8CE] text-xs bg-white"
                  >
                    {villages.map(v => (
                      <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Issue Title</label>
                  <input
                    required
                    value={issueTitle}
                    onChange={e => setIssueTitle(e.target.value)}
                    placeholder="e.g. Broken streetlight near Ward 2"
                    className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Category</label>
                  <select
                    value={issueCategory}
                    onChange={e => setIssueCategory(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[#D4D8CE] text-xs bg-white"
                  >
                    <option value="Road">Damaged Road</option>
                    <option value="Water">Water Supply</option>
                    <option value="Light">Streetlight</option>
                    <option value="Waste">Waste Management</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Description</label>
                  <textarea
                    required
                    rows={3}
                    value={issueDesc}
                    onChange={e => setIssueDesc(e.target.value)}
                    placeholder="Exact landmark and issue details…"
                    className="w-full p-2.5 rounded-lg border border-[#D4D8CE] text-xs"
                  />
                </div>
                <button type="submit" className="w-full h-9 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] transition-colors cursor-pointer">
                  Submit Issue Report
                </button>
              </form>
            )}

            {activeTab === 'blood-requests' && (
              <form onSubmit={handleBloodSubmit} className="space-y-4">
                <h2 className="text-lg font-bold text-[#18201A] pb-3 border-b border-[#E2E4DC]">
                  Request Blood Support
                </h2>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Village</label>
                  <select
                    value={bloodVillageId}
                    onChange={e => setBloodVillageId(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[#D4D8CE] text-xs bg-white"
                  >
                    {villages.map(v => (
                      <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#334036] mb-1">Blood Group</label>
                    <select
                      value={bloodGroup}
                      onChange={e => setBloodGroup(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-lg border border-[#D4D8CE] text-xs bg-white"
                    >
                      {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334036] mb-1">Urgency</label>
                    <select
                      value={bloodUrgency}
                      onChange={e => setBloodUrgency(e.target.value as BloodRequest['urgency'])}
                      className="w-full h-9 px-2.5 rounded-lg border border-[#D4D8CE] text-xs bg-white"
                    >
                      <option value="Normal">Normal</option>
                      <option value="Urgent">Urgent</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Hospital / Notes</label>
                  <textarea
                    required
                    rows={3}
                    value={bloodNotes}
                    onChange={e => setBloodNotes(e.target.value)}
                    placeholder="Hospital name, ward, and required timeframe…"
                    className="w-full p-2.5 rounded-lg border border-[#D4D8CE] text-xs"
                  />
                </div>
                <button type="submit" className="w-full h-9 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] transition-colors cursor-pointer">
                  Submit Blood Request
                </button>
              </form>
            )}

            {activeTab === 'applications' && (
              <form onSubmit={handleApplySubmit} className="space-y-4">
                <h2 className="text-lg font-bold text-[#18201A] pb-3 border-b border-[#E2E4DC]">
                  Apply for Local Job
                </h2>
                {approvedJobs.length === 0 ? (
                  <p className="text-xs text-[#556157]">No approved job openings available right now.</p>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#334036] mb-1">Select Vacancy</label>
                      <select
                        value={appVacancyId || approvedJobs[0]?.id}
                        onChange={e => setAppVacancyId(e.target.value)}
                        className="w-full h-9 px-2.5 rounded-lg border border-[#D4D8CE] text-xs bg-white"
                      >
                        {approvedJobs.map(j => (
                          <option key={j.id} value={j.id}>
                            {j.title} — {j.employer} ({villageName(j.village_id)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#334036] mb-1">Resume URL (optional)</label>
                      <input
                        type="url"
                        value={appResumeUrl}
                        onChange={e => setAppResumeUrl(e.target.value)}
                        placeholder="https://example.com/resume.pdf"
                        className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#334036] mb-1">Cover Note</label>
                      <textarea
                        required
                        rows={3}
                        value={appCoverNote}
                        onChange={e => setAppCoverNote(e.target.value)}
                        placeholder="Relevant local experience and availability…"
                        className="w-full p-2.5 rounded-lg border border-[#D4D8CE] text-xs"
                      />
                    </div>
                    <button type="submit" className="w-full h-9 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] transition-colors cursor-pointer">
                      Submit Application
                    </button>
                  </>
                )}
              </form>
            )}

            {activeTab === 'bookings' && (
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <h2 className="text-lg font-bold text-[#18201A] pb-3 border-b border-[#E2E4DC]">
                  Book a Local Service Provider
                </h2>
                {approvedWorkers.length === 0 ? (
                  <p className="text-xs text-[#556157]">No approved service workers available right now.</p>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#334036] mb-1">Service Provider</label>
                      <select
                        value={bookingWorkerId || approvedWorkers[0]?.id}
                        onChange={e => setBookingWorkerId(e.target.value)}
                        className="w-full h-9 px-2.5 rounded-lg border border-[#D4D8CE] text-xs bg-white"
                      >
                        {approvedWorkers.map(w => (
                          <option key={w.id} value={w.id}>
                            {w.name} — {w.service} ({villageName(w.village_id)})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#334036] mb-1">Preferred Date &amp; Time</label>
                      <input
                        required
                        value={bookingTime}
                        onChange={e => setBookingTime(e.target.value)}
                        placeholder="e.g. 2026-12-12 09:30 AM"
                        className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#334036] mb-1">Work Details / Address</label>
                      <textarea
                        required
                        rows={3}
                        value={bookingNotes}
                        onChange={e => setBookingNotes(e.target.value)}
                        placeholder="Ward number, house name, and work needed…"
                        className="w-full p-2.5 rounded-lg border border-[#D4D8CE] text-xs"
                      />
                    </div>
                    <button type="submit" className="w-full h-9 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] transition-colors cursor-pointer">
                      Request Booking
                    </button>
                  </>
                )}
              </form>
            )}
          </div>

          {/* Right Tracker / Review List */}
          <div className="lg:col-span-7 bg-white border border-[#E2E4DC] rounded-xl p-6">
            <h2 className="text-lg font-bold text-[#18201A] pb-3 border-b border-[#E2E4DC] mb-4">
              {isAdmin || isProvider ? 'Review & Status Management' : 'Your Submitted Requests'}
            </h2>

            {activeTab === 'issues' && (
              <div className="divide-y divide-[#E2E4DC]">
                {visibleIssues.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#556157]">No community issues recorded yet.</p>
                ) : (
                  visibleIssues.map(i => (
                    <div key={i.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-semibold text-[#18201A]">{i.title}</div>
                          <div className="text-xs text-[#556157] font-mono-num">
                            {villageName(i.village_id)} · {i.category} · {i.resident_name} · {new Date(i.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        {canManageVillage(i.village_id) ? (
                          <select
                            value={i.status}
                            onChange={e => void updateIssueStatus(i.id, e.target.value as IssueStatus)}
                            className={`h-8 px-2 rounded border border-[#E2E4DC] text-xs font-semibold bg-white ${workflowBadgeColor(i.status)}`}
                          >
                            <option value="Submitted">Submitted</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        ) : (
                          <span className={`text-xs font-semibold ${workflowBadgeColor(i.status)}`}>{i.status}</span>
                        )}
                      </div>
                      <p className="text-sm text-[#556157]">{i.description}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'blood-requests' && (
              <div className="divide-y divide-[#E2E4DC]">
                {visibleBloodRequests.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#556157]">No blood requests submitted yet.</p>
                ) : (
                  visibleBloodRequests.map(r => {
                    const sharedDonors = (r.shared_donor_ids || [])
                      .map(id => bloodDonors.find(d => d.id === id))
                      .filter(Boolean);
                    const donorResponses = r.donor_responses || [];
                    const canRespondAsDonor =
                      user &&
                      r.requester_id !== user.id &&
                      r.status !== 'Fulfilled' &&
                      (myDonor
                        ? myDonor.village_id === r.village_id && myDonor.blood_group === r.blood_group
                        : user.role === 'resident');
                    const myDecision = donorResponses.find(
                      resp => resp.donor_id === (myDonor?.id || user?.id)
                    )?.decision;

                    return (
                      <div key={r.id} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-sm font-semibold text-[#18201A]">
                              <span className="font-mono-num text-[#14532D] mr-2">{r.blood_group}</span>
                              {r.urgency} Request
                              {r.is_emergency && (
                                <span className="ml-2 text-xs font-semibold text-[#A16207]">
                                  · Emergency ({r.emergency_status || 'Pending Review'})
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-[#556157] font-mono-num">
                              {villageName(r.village_id)} · {r.requester_name} · {new Date(r.created_at).toLocaleDateString()}
                            </div>
                          </div>
                          {canManageVillage(r.village_id) ? (
                            <select
                              value={r.status}
                              onChange={e => void updateBloodRequestStatus(r.id, e.target.value as BloodRequestStatus)}
                              className={`h-8 px-2 rounded border border-[#E2E4DC] text-xs font-semibold bg-white ${workflowBadgeColor(r.status)}`}
                            >
                              <option value="Open">Open</option>
                              <option value="Matched">Matched</option>
                              <option value="Fulfilled">Fulfilled</option>
                            </select>
                          ) : (
                            <span className={`text-xs font-semibold ${workflowBadgeColor(r.status)}`}>{r.status}</span>
                          )}
                        </div>
                        <p className="text-sm text-[#556157]">{r.notes}</p>

                        {/* Village Admin Emergency Escalation (DFD 8.1) */}
                        {canManageVillage(r.village_id) && !r.is_emergency && r.status !== 'Fulfilled' && (
                          <div className="pt-1">
                            <button
                              type="button"
                              onClick={() => void raiseEmergencyBloodRequest(r.id)}
                              className="h-8 px-3 rounded-lg border border-[#A16207] text-[#A16207] text-xs font-semibold hover:bg-[#FEFCE8] transition-colors cursor-pointer"
                            >
                              Raise Emergency Request to Platform Owner
                            </button>
                          </div>
                        )}

                        {/* Shared Cross-Village Donor Details (DFD 8.4) */}
                        {sharedDonors.length > 0 && (canManageVillage(r.village_id) || r.requester_id === user?.id) && (
                          <div className="bg-[#EEF5F0]/70 border border-[#D3E3D8] rounded-lg p-3 space-y-1.5">
                            <div className="text-xs font-semibold text-[#14532D]">
                              Cross-Village Donors Shared by Platform Owner
                            </div>
                            <div className="divide-y divide-[#D3E3D8]">
                              {sharedDonors.map(d =>
                                d ? (
                                  <div key={d.id} className="py-1.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <span className="font-medium text-[#18201A]">
                                      {d.name} ({d.blood_group}) — {villageName(d.village_id)} · {d.location}
                                    </span>
                                    <span className="font-mono-num font-semibold text-[#14532D]">{d.phone}</span>
                                  </div>
                                ) : null
                              )}
                            </div>
                          </div>
                        )}

                        {/* Donor Reply Actions (DFD 5.6 / Level 0) */}
                        {canRespondAsDonor && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => void respondToBloodRequest(r.id, 'Accepted')}
                              className={`h-8 px-3 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                                myDecision === 'Accepted'
                                  ? 'bg-[#14532D] text-white'
                                  : 'bg-[#EEF5F0] text-[#14532D] hover:bg-[#DCECE1]'
                              }`}
                            >
                              {myDecision === 'Accepted' ? 'Accepted' : 'Accept Request'}
                            </button>
                            <button
                              type="button"
                              onClick={() => void respondToBloodRequest(r.id, 'Declined')}
                              className={`h-8 px-3 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                                myDecision === 'Declined'
                                  ? 'border-[#B91C1C] bg-[#FEF2F2] text-[#B91C1C]'
                                  : 'border-[#E2E4DC] bg-white text-[#556157] hover:bg-[#F2F4EE]'
                              }`}
                            >
                              {myDecision === 'Declined' ? 'Declined' : 'Decline'}
                            </button>
                          </div>
                        )}

                        {/* Recorded Donor Replies */}
                        {donorResponses.length > 0 && (
                          <div className="text-xs text-[#556157] space-y-1 pt-1">
                            {donorResponses.map(resp => (
                              <div key={resp.donor_id} className="font-mono-num">
                                Donor {resp.donor_name} ({resp.blood_group}):{' '}
                                <span
                                  className={
                                    resp.decision === 'Accepted'
                                      ? 'font-semibold text-[#14532D]'
                                      : 'font-semibold text-[#B91C1C]'
                                  }
                                >
                                  {resp.decision}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === 'applications' && (
              <div className="divide-y divide-[#E2E4DC]">
                {visibleApplications.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#556157]">No job applications submitted yet.</p>
                ) : (
                  visibleApplications.map(a => {
                    const job = jobVacancies.find(j => j.id === a.vacancy_id);
                    const safeResume = sanitizeUrl(a.resume_url);
                    return (
                      <div key={a.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-sm font-semibold text-[#18201A]">
                              {job?.title || 'Job Vacancy'} — {a.applicant_name}
                            </div>
                            <div className="text-xs text-[#556157] font-mono-num">
                              {villageName(a.village_id)} · Applied {new Date(a.applied_at).toLocaleDateString()}
                            </div>
                          </div>
                          {canManageVillage(a.village_id) ? (
                            <select
                              value={a.status}
                              onChange={e => void updateApplicationStatus(a.id, e.target.value as ApplicationStatus)}
                              className={`h-8 px-2 rounded border border-[#E2E4DC] text-xs font-semibold bg-white ${workflowBadgeColor(a.status)}`}
                            >
                              <option value="Applied">Applied</option>
                              <option value="Shortlisted">Shortlisted</option>
                              <option value="Selected">Selected</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          ) : (
                            <span className={`text-xs font-semibold ${workflowBadgeColor(a.status)}`}>{a.status}</span>
                          )}
                        </div>
                        <p className="text-sm text-[#556157]">{a.cover_note}</p>
                        {safeResume && (
                          <a
                            href={safeResume}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block text-xs font-semibold text-[#14532D] hover:underline"
                          >
                            View Resume &rarr;
                          </a>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === 'bookings' && (
              <div className="divide-y divide-[#E2E4DC]">
                {visibleBookings.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#556157]">No service bookings yet.</p>
                ) : (
                  visibleBookings.map(b => {
                    const canUpdateBooking = isProvider || canManageVillage(b.village_id);
                    return (
                      <div key={b.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-sm font-semibold text-[#18201A]">
                              {b.service} · {b.provider_name}
                            </div>
                            <div className="text-xs text-[#556157] font-mono-num">
                              {villageName(b.village_id)} · Client: {b.resident_name} · {b.requested_time}
                            </div>
                          </div>
                          {canUpdateBooking ? (
                            <select
                              value={b.status}
                              onChange={e => void updateBookingStatus(b.id, e.target.value as BookingStatus)}
                              className={`h-8 px-2 rounded border border-[#E2E4DC] text-xs font-semibold bg-white ${workflowBadgeColor(b.status)}`}
                            >
                              <option value="Requested">Requested</option>
                              <option value="Confirmed">Confirmed</option>
                              <option value="Completed">Completed</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          ) : (
                            <span className={`text-xs font-semibold ${workflowBadgeColor(b.status)}`}>{b.status}</span>
                          )}
                        </div>
                        <p className="text-sm text-[#556157]">{b.notes}</p>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </WorkspaceLayout>
  );
};
