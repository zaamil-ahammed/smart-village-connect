import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, X } from 'lucide-react';
import { CitizenActionType, VillageSiteRenderer } from '../components/VillageSiteRenderer';
import { useStore } from '../context/StoreContext';
import type { BloodRequest } from '../types';

export const PublicVillagePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const {
    user,
    villages,
    villageSettings,
    shopCategories,
    shops,
    busRoutes,
    workers,
    announcements,
    jobVacancies,
    bloodDonors,
    issues,
    bloodRequests,
    jobApplications,
    serviceBookings,
    notifications,
    submitIssue,
    bookService,
    applyForJob,
    submitBloodRequest,
    saveBloodDonor,
    respondToBloodRequest
  } = useStore();

  const [activeDrawer, setActiveDrawer] = useState<CitizenActionType | null>(null);
  const [drawerNotice, setDrawerNotice] = useState<string>('');
  const [drawerError, setDrawerError] = useState<string>('');

  // Form states for DFD 5.2 - 5.6
  const [issueTitle, setIssueTitle] = useState('');
  const [issueCategory, setIssueCategory] = useState('Road');
  const [issueDesc, setIssueDesc] = useState('');

  const [bookingWorkerId, setBookingWorkerId] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');

  const [jobId, setJobId] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');

  const [bloodGroup, setBloodGroup] = useState('O+');
  const [bloodUrgency, setBloodUrgency] = useState<BloodRequest['urgency']>('Urgent');
  const [bloodNotes, setBloodNotes] = useState('');

  const [donorName, setDonorName] = useState('');
  const [donorGroup, setDonorGroup] = useState('O+');
  const [donorLocation, setDonorLocation] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [donorAvailable, setDonorAvailable] = useState(true);
  const [donorConsent, setDonorConsent] = useState(true);

  const village = villages.find(v => v.slug === slug);

  const villageWorkers = useMemo(
    () => (village ? workers.filter(w => w.village_id === village.id && w.publication_status === 'approved') : []),
    [village, workers]
  );
  const villageJobs = useMemo(
    () => (village ? jobVacancies.filter(j => j.village_id === village.id && j.status === 'approved') : []),
    [village, jobVacancies]
  );

  if (!village) {
    return (
      <div className="min-h-screen bg-[#F9FAF8] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E2E4DC] rounded-xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-[#18201A]">Village portal not found</h1>
          <p className="text-sm text-[#556157]">
            We could not find a registered village at <span className="font-mono-num">/village/{slug}</span>.
          </p>
          <Link
            to="/directory"
            className="inline-flex items-center justify-center h-10 px-4 rounded-lg bg-[#14532D] text-white text-sm font-semibold hover:bg-[#0F3F22]"
          >
            Browse Village Directory
          </Link>
        </div>
      </div>
    );
  }

  const settings = villageSettings.find(s => s.village_id === village.id) || {
    village_id: village.id,
    template_id: 'civic-heritage' as const,
    primary_color: '#14532D',
    logo_url: '',
    is_published: false,
    homepage_sections: {
      showHero: true,
      showAnnouncements: true,
      showQuickContacts: true,
      heroTagline: village.description,
      quickContacts: []
    }
  };

  const canAdminAccess =
    user?.role === 'platform_admin' ||
    (user?.role === 'village_admin' && user.village_id === village.id);

  if (!settings.is_published && !canAdminAccess) {
    return (
      <div className="min-h-screen bg-[#F9FAF8] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E2E4DC] rounded-xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-[#18201A]">{village.name} Portal Coming Soon</h1>
          <p className="text-sm text-[#556157]">
            This village website is currently being prepared by its local panchayat office.
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center h-10 px-4 rounded-lg border border-[#E2E4DC] bg-white text-sm font-semibold text-[#18201A] hover:bg-[#F2F4EE]"
          >
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  const openCitizenAction = (action: CitizenActionType, prefillId?: string) => {
    setDrawerNotice('');
    setDrawerError('');
    if (action === 'booking') {
      setBookingWorkerId(prefillId || villageWorkers[0]?.id || '');
    } else if (action === 'job') {
      setJobId(prefillId || villageJobs[0]?.id || '');
    } else if (action === 'donor' && user) {
      const existing = bloodDonors.find(d => d.user_id === user.id && d.village_id === village.id);
      setDonorName(existing?.name || user.full_name);
      setDonorGroup(existing?.blood_group || 'O+');
      setDonorLocation(existing?.location || '');
      setDonorPhone(existing?.phone || '');
      setDonorAvailable(existing?.availability ?? true);
      setDonorConsent(existing?.consent_settings ?? true);
    }
    setActiveDrawer(action);
  };

  const drawerTitles: Record<CitizenActionType, string> = {
    issue: `Report Issue in ${village.name}`,
    booking: `Book Local Service in ${village.name}`,
    job: `Apply for Job in ${village.name}`,
    blood: `Request Blood in ${village.name}`,
    donor: `Register as Blood Donor`,
    'my-requests': `My Requests & Alerts — ${village.name}`
  };

  const myIssues = issues.filter(i => i.village_id === village.id && i.resident_id === user?.id);
  const myBookings = serviceBookings.filter(b => b.village_id === village.id && b.resident_id === user?.id);
  const myApps = jobApplications.filter(a => a.village_id === village.id && a.applicant_id === user?.id);
  const myDonorProfile = bloodDonors.find(d => d.user_id === user?.id && d.consent_settings);
  const myBlood = bloodRequests.filter(
    r =>
      r.village_id === village.id &&
      (r.requester_id === user?.id ||
        (myDonorProfile &&
          myDonorProfile.village_id === village.id &&
          myDonorProfile.blood_group === r.blood_group &&
          r.status !== 'Fulfilled'))
  );
  const myAlerts = notifications.filter(n => n.village_id === village.id);

  return (
    <div className="min-h-screen bg-[#F2F4EE] py-6 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto mb-4 flex items-center justify-between gap-4">
        <Link
          to={user ? '/directory' : '/'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#556157] hover:text-[#18201A]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{user ? 'Back to Directory' : 'Back to Showcase'}</span>
        </Link>
        {!user ? (
          <Link to="/login" className="text-xs font-semibold text-[#14532D] hover:underline">
            Sign in to submit requests &rarr;
          </Link>
        ) : (
          <Link to="/dashboard" className="text-xs font-semibold text-[#14532D] hover:underline">
            Open Workspace &rarr;
          </Link>
        )}
      </div>

      <div className="max-w-5xl mx-auto">
        <VillageSiteRenderer
          village={village}
          settings={settings}
          busRoutes={busRoutes.filter(b => b.village_id === village.id)}
          workers={workers.filter(w => w.village_id === village.id)}
          announcements={announcements.filter(a => a.village_id === village.id)}
          jobs={jobVacancies.filter(j => j.village_id === village.id)}
          donors={bloodDonors.filter(d => d.village_id === village.id)}
          shops={shops.filter(s => s.village_id === village.id)}
          shopCategories={shopCategories}
          onCitizenAction={openCitizenAction}
        />
      </div>

      {activeDrawer && (
        <div className="fixed inset-0 z-50 bg-[#18201A]/45 flex justify-end">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="citizen-drawer-title"
            className="w-full max-w-md bg-white h-full border-l border-[#E2E4DC] shadow-2xl flex flex-col"
          >
            <div className="px-6 py-4 border-b border-[#E2E4DC] flex items-center justify-between gap-3">
              <h2 id="citizen-drawer-title" className="text-base font-bold text-[#18201A]">
                {drawerTitles[activeDrawer]}
              </h2>
              <button
                type="button"
                onClick={() => setActiveDrawer(null)}
                className="p-1.5 rounded-lg text-[#556157] hover:bg-[#F2F4EE] cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {!user ? (
                <div className="bg-[#F9FAF8] border border-[#E2E4DC] rounded-xl p-5 space-y-3">
                  <div className="text-sm font-semibold text-[#18201A]">Citizen sign-in required</div>
                  <p className="text-xs text-[#556157] leading-relaxed">
                    Please sign in with your citizen account so your submissions, bookings, and alerts stay tied to your profile.
                  </p>
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center h-9 px-4 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22]"
                  >
                    Sign In or Create Account
                  </Link>
                </div>
              ) : (
                <>
                  {drawerError && (
                    <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
                      {drawerError}
                    </div>
                  )}
                  {drawerNotice && (
                    <div className="p-3 rounded-lg bg-[#EEF5F0] border border-[#C6DFCD] text-xs text-[#14532D]">
                      {drawerNotice}
                    </div>
                  )}

                  {activeDrawer === 'issue' && (
                    <form
                      onSubmit={async e => {
                        e.preventDefault();
                        setDrawerError('');
                        const res = await submitIssue({
                          village_id: village.id,
                          title: issueTitle,
                          category: issueCategory,
                          description: issueDesc
                        });
                        if (!res.ok) {
                          setDrawerError(res.error || 'Could not submit issue.');
                          return;
                        }
                        setIssueTitle('');
                        setIssueDesc('');
                        setDrawerNotice('Issue submitted to the village office.');
                      }}
                      className="space-y-4"
                    >
                      <div>
                        <label className="block text-xs font-semibold text-[#334036] mb-1">Issue Title</label>
                        <input
                          required
                          value={issueTitle}
                          onChange={e => setIssueTitle(e.target.value)}
                          placeholder="e.g. Water pipe leak near Ward 3"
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
                        <label className="block text-xs font-semibold text-[#334036] mb-1">Location &amp; Details</label>
                        <textarea
                          required
                          rows={3}
                          value={issueDesc}
                          onChange={e => setIssueDesc(e.target.value)}
                          className="w-full p-2.5 rounded-lg border border-[#D4D8CE] text-xs"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full h-9 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] cursor-pointer"
                      >
                        Submit Issue Report
                      </button>
                    </form>
                  )}

                  {activeDrawer === 'booking' && (
                    villageWorkers.length === 0 ? (
                      <p className="text-xs text-[#556157]">No approved workers available in {village.name} yet.</p>
                    ) : (
                      <form
                        onSubmit={async e => {
                          e.preventDefault();
                          setDrawerError('');
                          const worker = villageWorkers.find(w => w.id === (bookingWorkerId || villageWorkers[0].id));
                          if (!worker) return;
                          const res = await bookService({
                            village_id: village.id,
                            provider_id: worker.id,
                            service: worker.service,
                            requested_time: bookingTime,
                            notes: bookingNotes
                          });
                          if (!res.ok) {
                            setDrawerError(res.error || 'Could not create booking.');
                            return;
                          }
                          setBookingTime('');
                          setBookingNotes('');
                          setDrawerNotice(`Booking request sent to ${worker.name}.`);
                        }}
                        className="space-y-4"
                      >
                        <div>
                          <label className="block text-xs font-semibold text-[#334036] mb-1">Select Worker</label>
                          <select
                            value={bookingWorkerId || villageWorkers[0].id}
                            onChange={e => setBookingWorkerId(e.target.value)}
                            className="w-full h-9 px-2.5 rounded-lg border border-[#D4D8CE] text-xs bg-white"
                          >
                            {villageWorkers.map(w => (
                              <option key={w.id} value={w.id}>
                                {w.name} — {w.service}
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
                            placeholder="e.g. Tomorrow 10:00 AM"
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
                            className="w-full p-2.5 rounded-lg border border-[#D4D8CE] text-xs"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full h-9 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] cursor-pointer"
                        >
                          Request Service Booking
                        </button>
                      </form>
                    )
                  )}

                  {activeDrawer === 'job' && (
                    villageJobs.length === 0 ? (
                      <p className="text-xs text-[#556157]">No approved job vacancies open in {village.name}.</p>
                    ) : (
                      <form
                        onSubmit={async e => {
                          e.preventDefault();
                          setDrawerError('');
                          const selectedJob = villageJobs.find(j => j.id === (jobId || villageJobs[0].id));
                          if (!selectedJob) return;
                          const res = await applyForJob({
                            vacancy_id: selectedJob.id,
                            village_id: village.id,
                            resume_url: resumeUrl,
                            cover_note: coverNote
                          });
                          if (!res.ok) {
                            setDrawerError(res.error || 'Could not submit application.');
                            return;
                          }
                          setResumeUrl('');
                          setCoverNote('');
                          setDrawerNotice(`Applied for ${selectedJob.title}.`);
                        }}
                        className="space-y-4"
                      >
                        <div>
                          <label className="block text-xs font-semibold text-[#334036] mb-1">Vacancy</label>
                          <select
                            value={jobId || villageJobs[0].id}
                            onChange={e => setJobId(e.target.value)}
                            className="w-full h-9 px-2.5 rounded-lg border border-[#D4D8CE] text-xs bg-white"
                          >
                            {villageJobs.map(j => (
                              <option key={j.id} value={j.id}>
                                {j.title} — {j.employer}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#334036] mb-1">Resume Link (optional)</label>
                          <input
                            type="url"
                            value={resumeUrl}
                            onChange={e => setResumeUrl(e.target.value)}
                            placeholder="https://example.com/resume.pdf"
                            className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#334036] mb-1">Cover Note</label>
                          <textarea
                            required
                            rows={3}
                            value={coverNote}
                            onChange={e => setCoverNote(e.target.value)}
                            className="w-full p-2.5 rounded-lg border border-[#D4D8CE] text-xs"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full h-9 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] cursor-pointer"
                        >
                          Submit Application
                        </button>
                      </form>
                    )
                  )}

                  {activeDrawer === 'blood' && (
                    <form
                      onSubmit={async e => {
                        e.preventDefault();
                        setDrawerError('');
                        const res = await submitBloodRequest({
                          village_id: village.id,
                          blood_group: bloodGroup,
                          urgency: bloodUrgency,
                          notes: bloodNotes
                        });
                        if (!res.ok) {
                          setDrawerError(res.error || 'Could not submit blood request.');
                          return;
                        }
                        setBloodNotes('');
                        setDrawerNotice('Blood request posted and matching opted-in village donors alerted.');
                      }}
                      className="space-y-4"
                    >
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
                        <label className="block text-xs font-semibold text-[#334036] mb-1">Hospital / Case Details</label>
                        <textarea
                          required
                          rows={3}
                          value={bloodNotes}
                          onChange={e => setBloodNotes(e.target.value)}
                          placeholder="Hospital name, ward, and contact instructions…"
                          className="w-full p-2.5 rounded-lg border border-[#D4D8CE] text-xs"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full h-9 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] cursor-pointer"
                      >
                        Request Blood Support
                      </button>
                    </form>
                  )}

                  {activeDrawer === 'donor' && (
                    <form
                      onSubmit={async e => {
                        e.preventDefault();
                        setDrawerError('');
                        const existing = bloodDonors.find(
                          d => d.user_id === user.id && d.village_id === village.id
                        );
                        const res = await saveBloodDonor({
                          id: existing?.id,
                          village_id: village.id,
                          user_id: user.id,
                          name: donorName,
                          blood_group: donorGroup,
                          location: donorLocation,
                          phone: donorPhone,
                          availability: donorAvailable,
                          consent_settings: donorConsent,
                          status: 'approved'
                        });
                        if (!res.ok) {
                          setDrawerError(res.error || 'Could not save donor registration.');
                          return;
                        }
                        setDrawerNotice('Blood donor registration and consent preferences saved.');
                      }}
                      className="space-y-4"
                    >
                      <div>
                        <label className="block text-xs font-semibold text-[#334036] mb-1">Donor Name</label>
                        <input
                          required
                          value={donorName}
                          onChange={e => setDonorName(e.target.value)}
                          className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#334036] mb-1">Blood Group</label>
                          <select
                            value={donorGroup}
                            onChange={e => setDonorGroup(e.target.value)}
                            className="w-full h-9 px-2.5 rounded-lg border border-[#D4D8CE] text-xs bg-white"
                          >
                            {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                              <option key={bg} value={bg}>{bg}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#334036] mb-1">Phone</label>
                          <input
                            required
                            value={donorPhone}
                            onChange={e => setDonorPhone(e.target.value)}
                            placeholder="+91 98..."
                            className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#334036] mb-1">Ward / Locality</label>
                        <input
                          required
                          value={donorLocation}
                          onChange={e => setDonorLocation(e.target.value)}
                          placeholder="e.g. Ward 3"
                          className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs"
                        />
                      </div>
                      <label className="flex items-center gap-2 text-xs text-[#334036] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={donorAvailable}
                          onChange={e => setDonorAvailable(e.target.checked)}
                          className="w-4 h-4 accent-[#14532D]"
                        />
                        Currently available to donate
                      </label>
                      <label className="flex items-center gap-2 text-xs text-[#334036] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={donorConsent}
                          onChange={e => setDonorConsent(e.target.checked)}
                          className="w-4 h-4 accent-[#14532D]"
                        />
                        Consent to receive blood alerts and share details with village/emergency coordinators
                      </label>
                      <button
                        type="submit"
                        className="w-full h-9 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] cursor-pointer"
                      >
                        Save Donor Registration
                      </button>
                    </form>
                  )}

                  {activeDrawer === 'my-requests' && (
                    <div className="space-y-5">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#556157] mb-2">
                          Issues ({myIssues.length})
                        </h3>
                        {myIssues.length === 0 ? (
                          <p className="text-xs text-[#556157]">No reported issues here.</p>
                        ) : (
                          <div className="space-y-2">
                            {myIssues.map(i => (
                              <div key={i.id} className="p-3 rounded-lg border border-[#E2E4DC] text-xs">
                                <div className="font-semibold text-[#18201A]">{i.title}</div>
                                <div className="text-[#14532D] font-semibold mt-0.5">{i.status}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#556157] mb-2">
                          Service Bookings ({myBookings.length})
                        </h3>
                        {myBookings.length === 0 ? (
                          <p className="text-xs text-[#556157]">No service bookings here.</p>
                        ) : (
                          <div className="space-y-2">
                            {myBookings.map(b => (
                              <div key={b.id} className="p-3 rounded-lg border border-[#E2E4DC] text-xs">
                                <div className="font-semibold text-[#18201A]">{b.service} · {b.provider_name}</div>
                                <div className="text-[#556157] mt-0.5">{b.requested_time} · <span className="font-semibold text-[#14532D]">{b.status}</span></div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#556157] mb-2">
                          Job Applications ({myApps.length})
                        </h3>
                        {myApps.length === 0 ? (
                          <p className="text-xs text-[#556157]">No job applications here.</p>
                        ) : (
                          <div className="space-y-2">
                            {myApps.map(a => {
                              const job = jobVacancies.find(j => j.id === a.vacancy_id);
                              return (
                                <div key={a.id} className="p-3 rounded-lg border border-[#E2E4DC] text-xs">
                                  <div className="font-semibold text-[#18201A]">{job?.title || 'Job Opening'}</div>
                                  <div className="text-[#14532D] font-semibold mt-0.5">{a.status}</div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#556157] mb-2">
                          Blood Requests &amp; Donor Matches ({myBlood.length})
                        </h3>
                        {myBlood.length === 0 ? (
                          <p className="text-xs text-[#556157]">No matching or submitted blood requests here.</p>
                        ) : (
                          <div className="space-y-2">
                            {myBlood.map(r => (
                              <div key={r.id} className="p-3 rounded-lg border border-[#E2E4DC] text-xs space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-semibold text-[#18201A]">{r.blood_group} · {r.urgency}</span>
                                  <span className="font-semibold text-[#14532D]">{r.status}</span>
                                </div>
                                <p className="text-[#556157]">{r.notes}</p>
                                {r.requester_id !== user.id && r.status !== 'Fulfilled' && (
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => void respondToBloodRequest(r.id, 'Accepted')}
                                      className="h-7 px-2.5 rounded bg-[#14532D] text-white text-[11px] font-semibold cursor-pointer"
                                    >
                                      Accept
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => void respondToBloodRequest(r.id, 'Declined')}
                                      className="h-7 px-2.5 rounded border border-[#E2E4DC] text-[#556157] text-[11px] font-semibold cursor-pointer"
                                    >
                                      Decline
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#556157] mb-2">
                          Recent Village Alerts ({myAlerts.length})
                        </h3>
                        {myAlerts.length === 0 ? (
                          <p className="text-xs text-[#556157]">No recent alerts.</p>
                        ) : (
                          <div className="space-y-2">
                            {myAlerts.slice(0, 5).map(n => (
                              <div key={n.id} className="p-2.5 rounded-lg border border-[#E2E4DC] text-xs text-[#334036]">
                                {n.message}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
