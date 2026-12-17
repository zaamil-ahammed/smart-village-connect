import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Bus,
  Droplets,
  Globe,
  Megaphone,
  Plus,
  Search,
  Store,
  Wrench,
  X
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getVillageCoverImage, SHOWCASE_HERO_IMAGE } from '../data/villageVisuals';

export const LandingPage: React.FC = () => {
  const {
    user,
    villages,
    villageSettings,
    shops,
    busRoutes,
    workers,
    announcements,
    jobVacancies,
    submitVillageRequest,
    language,
    toggleLanguage,
    t
  } = useStore();

  const [query, setQuery] = useState('');
  const [requestOpen, setRequestOpen] = useState(false);
  const [reqVillageName, setReqVillageName] = useState('');
  const [reqDistrict, setReqDistrict] = useState('');
  const [reqContactName, setReqContactName] = useState(user?.full_name || '');
  const [reqContactInfo, setReqContactInfo] = useState(user?.email || '');
  const [reqReason, setReqReason] = useState('');
  const [reqError, setReqError] = useState('');
  const [reqSuccess, setReqSuccess] = useState('');

  const publishedVillages = useMemo(
    () =>
      villages.filter(v => {
        const settings = villageSettings.find(s => s.village_id === v.id);
        return settings?.is_published;
      }),
    [villages, villageSettings]
  );

  const filteredVillages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return publishedVillages;
    return publishedVillages.filter(
      v =>
        v.name.toLowerCase().includes(q) ||
        v.district.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q)
    );
  }, [publishedVillages, query]);

  const approvedRouteCount = busRoutes.filter(r => r.status === 'approved').length;
  const approvedWorkerCount = workers.filter(w => w.publication_status === 'approved').length;
  const approvedAnnouncementCount = announcements.filter(a => a.status === 'approved').length;
  const approvedJobCount = jobVacancies.filter(j => j.status === 'approved').length;
  const approvedShopCount = shops.filter(s => s.status === 'approved').length;

  const handleVillageRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReqError('');
    setReqSuccess('');
    const res = await submitVillageRequest({
      village_name: reqVillageName,
      district: reqDistrict,
      requester_name: reqContactName,
      requester_contact: reqContactInfo,
      reason: reqReason
    });
    if (!res.ok) {
      setReqError(res.error || 'Could not submit village request.');
      return;
    }
    setReqSuccess('Request submitted. Our Platform Owner team will review and set up your village portal.');
    setReqVillageName('');
    setReqDistrict('');
    setReqReason('');
  };

  return (
    <div className="min-h-screen bg-[#F9FAF8] text-[#18201A]">
      <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur border-b border-[#E2E4DC]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-2.5 font-semibold text-[#18201A] whitespace-nowrap shrink-0">
            <span className="w-8 h-8 rounded-lg bg-[#14532D] text-white flex items-center justify-center text-xs font-bold tracking-wider shrink-0">
              SV
            </span>
            <span className="font-display text-lg font-semibold tracking-tight">{t('brand')}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#556157]" aria-label="Primary">
            <Link to="/directory" className="hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0">
              {t('directory')}
            </Link>
            <Link to="/modules/bus-routes" className="hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0">
              {t('busRoutes')}
            </Link>
            <Link to="/modules/workers" className="hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0">
              {t('workers')}
            </Link>
            <Link to="/modules/jobs" className="hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0">
              {t('jobs')}
            </Link>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#334036] hover:bg-[#F2F4EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#14532D]" />
              <span>{language === 'en' ? 'മലയാളം' : 'English'}</span>
            </button>
            <Link
              to={user ? '/dashboard' : '/login'}
              className="inline-flex items-center justify-center h-9 px-4 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] transition-colors whitespace-nowrap shrink-0"
            >
              {user ? 'Open Portal' : t('signIn')}
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-16">
        {/* Editorial Hero + Live Directory Search */}
        <section className="grid lg:grid-cols-12 gap-10 items-center pb-12 border-b border-[#E2E4DC]">
          <div className="lg:col-span-7 space-y-6">
            <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#A16207]">
              Regional Gram Panchayat Network
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-[#18201A] leading-[1.1] max-w-xl">
              Civic portals and daily public services for every village.
            </h1>
            <p className="text-base sm:text-lg text-[#556157] leading-relaxed max-w-xl">
              Find your village portal to check local bus timings, contact verified tradespeople,
              read official announcements, and submit community requests.
            </p>

            {/* Instant Directory Search */}
            <div className="max-w-xl bg-white border border-[#E2E4DC] rounded-xl p-2 flex items-center gap-2 focus-within:border-[#14532D] transition-colors">
              <Search className="w-4 h-4 text-[#556157] ml-2.5 shrink-0" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search by village name or district…"
                aria-label="Search villages by name or district"
                className="flex-1 h-9 text-sm text-[#18201A] placeholder:text-[#78857A] focus:outline-none bg-transparent"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="p-1.5 text-[#556157] hover:text-[#18201A] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <Link
                to="/directory"
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] transition-colors shrink-0"
              >
                <span>All Villages</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setReqError('');
                  setReqSuccess('');
                  setRequestOpen(true);
                }}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-[#14532D] bg-white text-xs font-semibold text-[#14532D] hover:bg-[#EEF5F0] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t('requestVillage')}</span>
              </button>
              <span className="text-xs text-[#556157] font-mono-num">
                <strong className="text-[#18201A] font-semibold">{publishedVillages.length}</strong> live portals ·{' '}
                <strong className="text-[#18201A] font-semibold">{approvedRouteCount}</strong> bus routes ·{' '}
                <strong className="text-[#18201A] font-semibold">{approvedWorkerCount}</strong> workers
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="bg-white border border-[#E2E4DC] rounded-xl overflow-hidden">
              <div className="aspect-[16/10] bg-[#EEF5F0] overflow-hidden">
                <img
                  src={SHOWCASE_HERO_IMAGE}
                  alt="Green Valley Gram Panchayat square and village road"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="px-5 py-4 flex items-center justify-between gap-4 border-t border-[#E2E4DC]">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#18201A] truncate">
                    {publishedVillages[0]?.name || 'Green Valley'} Panchayat
                  </div>
                  <div className="text-xs text-[#556157] mt-0.5 truncate">
                    {publishedVillages[0]?.district || 'Ernakulam'} District · Official Public Portal
                  </div>
                </div>
                {publishedVillages[0] && (
                  <Link
                    to={`/village/${publishedVillages[0].slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] hover:text-[#0F3F22] shrink-0"
                  >
                    <span>Visit</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Live Village Showcase */}
        <section id="villages" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#18201A]">Live Village Portals</h2>
              <p className="text-sm text-[#556157] mt-1">
                Explore published community websites, local announcements, and ward contacts.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setReqError('');
                  setReqSuccess('');
                  setRequestOpen(true);
                }}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#14532D] hover:border-[#14532D] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t('requestVillage')}</span>
              </button>
              <Link
                to="/directory"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:text-[#0F3F22]"
              >
                <span>Open Full Directory</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {filteredVillages.length === 0 ? (
            <div className="bg-white border border-[#E2E4DC] rounded-xl p-10 text-center space-y-3">
              <p className="text-sm text-[#556157]">No published villages matched &ldquo;{query}&rdquo;.</p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="inline-flex items-center justify-center h-9 px-4 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#18201A] hover:bg-[#F2F4EE] cursor-pointer"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVillages.map((village, idx) => {
                const routeCount = busRoutes.filter(
                  b => b.village_id === village.id && b.status === 'approved'
                ).length;
                const workerCount = workers.filter(
                  w => w.village_id === village.id && w.publication_status === 'approved'
                ).length;
                const noticeCount = announcements.filter(
                  a => a.village_id === village.id && a.status === 'approved'
                ).length;

                return (
                  <article
                    key={village.id}
                    className="bg-white border border-[#E2E4DC] rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#14532D]/50 transition-colors"
                  >
                    <div>
                      <div className="aspect-[16/9] bg-[#EEF5F0] overflow-hidden border-b border-[#E2E4DC]">
                        <img
                          src={getVillageCoverImage(village.slug, idx)}
                          alt={`${village.name} community view`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-5 space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#556157]">
                          <span>{village.district} District</span>
                          <span className="font-semibold text-[#14532D]">{t('published')}</span>
                        </div>
                        <h3 className="text-xl font-bold text-[#18201A]">{village.name}</h3>
                        <p className="text-sm text-[#556157] leading-relaxed line-clamp-2">
                          {village.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-[#E2E4DC] bg-[#F9FAF8]/60 flex items-center justify-between gap-3">
                      <span className="text-xs font-mono-num text-[#556157]">
                        {routeCount} routes · {workerCount} workers · {noticeCount} notices
                      </span>
                      <Link
                        to={`/village/${village.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] hover:text-[#0F3F22] whitespace-nowrap shrink-0"
                      >
                        <span>Visit</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Public Civic Services Directory */}
        <section className="space-y-6 pt-4 border-t border-[#E2E4DC]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#18201A]">Public Civic Directories</h2>
              <p className="text-sm text-[#556157] mt-1">
                Direct access to verified local schedules, skilled workers, notices, and emergency support.
              </p>
            </div>
            <Link
              to={user ? '/workflows/issues' : '/login'}
              className="text-xs font-semibold text-[#A16207] hover:underline"
            >
              Need to report an issue or book a service? Sign in &rarr;
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Link
              to="/modules/bus-routes"
              className="bg-white border border-[#E2E4DC] rounded-xl p-5 hover:border-[#14532D] transition-colors space-y-2.5"
            >
              <Bus className="w-5 h-5 text-[#14532D]" />
              <div className="text-sm font-semibold text-[#18201A]">{t('busRoutes')}</div>
              <div className="text-xs font-mono-num text-[#556157]">{approvedRouteCount} active schedules</div>
            </Link>

            <Link
              to="/modules/workers"
              className="bg-white border border-[#E2E4DC] rounded-xl p-5 hover:border-[#14532D] transition-colors space-y-2.5"
            >
              <Wrench className="w-5 h-5 text-[#14532D]" />
              <div className="text-sm font-semibold text-[#18201A]">{t('workers')}</div>
              <div className="text-xs font-mono-num text-[#556157]">{approvedWorkerCount} verified providers</div>
            </Link>

            <Link
              to="/modules/announcements"
              className="bg-white border border-[#E2E4DC] rounded-xl p-5 hover:border-[#14532D] transition-colors space-y-2.5"
            >
              <Megaphone className="w-5 h-5 text-[#14532D]" />
              <div className="text-sm font-semibold text-[#18201A]">{t('announcements')}</div>
              <div className="text-xs font-mono-num text-[#556157]">{approvedAnnouncementCount} recent notices</div>
            </Link>

            <Link
              to="/modules/jobs"
              className="bg-white border border-[#E2E4DC] rounded-xl p-5 hover:border-[#14532D] transition-colors space-y-2.5"
            >
              <Briefcase className="w-5 h-5 text-[#14532D]" />
              <div className="text-sm font-semibold text-[#18201A]">{t('jobs')}</div>
              <div className="text-xs font-mono-num text-[#556157]">{approvedJobCount} open vacancies</div>
            </Link>

            <Link
              to="/modules/shops"
              className="bg-white border border-[#E2E4DC] rounded-xl p-5 hover:border-[#14532D] transition-colors space-y-2.5"
            >
              <Store className="w-5 h-5 text-[#14532D]" />
              <div className="text-sm font-semibold text-[#18201A]">{t('shops')}</div>
              <div className="text-xs font-mono-num text-[#556157]">{approvedShopCount} verified local shops</div>
            </Link>

            <Link
              to="/modules/blood-donors"
              className="bg-white border border-[#E2E4DC] rounded-xl p-5 hover:border-[#14532D] transition-colors space-y-2.5"
            >
              <Droplets className="w-5 h-5 text-[#A16207]" />
              <div className="text-sm font-semibold text-[#18201A]">{t('bloodDonors')}</div>
              <div className="text-xs text-[#556157]">Consent-verified directory</div>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E4DC] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#556157]">
          <div className="flex items-center gap-2 font-medium text-[#18201A]">
            <span className="font-display font-semibold">{t('brand')}</span>
            <span>·</span>
            <span className="font-normal text-[#556157]">Civic Village Portals &amp; Local Services</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/directory" className="hover:text-[#14532D]">Directory</Link>
            <Link to="/modules/shops" className="hover:text-[#14532D]">{t('shops')}</Link>
            <Link to="/modules/announcements" className="hover:text-[#14532D]">Notices</Link>
            <Link to="/login" className="hover:text-[#14532D]">{user ? 'Workspace' : 'Citizen Sign In'}</Link>
          </div>
        </div>
      </footer>

      {requestOpen && (
        <div className="fixed inset-0 z-50 bg-[#18201A]/45 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="request-village-title"
            className="w-full max-w-lg bg-white border border-[#E2E4DC] rounded-xl shadow-xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#E2E4DC] flex items-center justify-between">
              <h2 id="request-village-title" className="text-lg font-bold text-[#18201A]">
                {t('requestVillage')}
              </h2>
              <button
                type="button"
                onClick={() => setRequestOpen(false)}
                className="p-1.5 rounded-lg text-[#556157] hover:bg-[#F2F4EE] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleVillageRequestSubmit} className="p-6 space-y-4">
              <p className="text-xs text-[#556157]">
                Don&apos;t see your village listed yet? Request a dedicated civic portal for your Gram Panchayat or local community.
              </p>

              {reqError && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]">
                  {reqError}
                </div>
              )}
              {reqSuccess && (
                <div className="p-3 rounded-lg bg-[#EEF5F0] border border-[#C6DFCD] text-xs text-[#14532D]">
                  {reqSuccess}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Village / Panchayat Name</label>
                  <input
                    required
                    value={reqVillageName}
                    onChange={e => setReqVillageName(e.target.value)}
                    placeholder="e.g. Kumbalangi"
                    className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs focus:outline-none focus:border-[#14532D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">District</label>
                  <input
                    required
                    value={reqDistrict}
                    onChange={e => setReqDistrict(e.target.value)}
                    placeholder="e.g. Ernakulam"
                    className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs focus:outline-none focus:border-[#14532D]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Your Full Name</label>
                  <input
                    required
                    value={reqContactName}
                    onChange={e => setReqContactName(e.target.value)}
                    placeholder="Full name"
                    className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs focus:outline-none focus:border-[#14532D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Phone or Email</label>
                  <input
                    required
                    value={reqContactInfo}
                    onChange={e => setReqContactInfo(e.target.value)}
                    placeholder="+91 98... or email"
                    className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs focus:outline-none focus:border-[#14532D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334036] mb-1">Community Details / Reason</label>
                <textarea
                  required
                  rows={3}
                  value={reqReason}
                  onChange={e => setReqReason(e.target.value)}
                  placeholder="Share ward count, local panchayat details, or why your community needs a portal…"
                  className="w-full p-2.5 rounded-lg border border-[#D4D8CE] text-xs focus:outline-none focus:border-[#14532D]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setRequestOpen(false)}
                  className="h-9 px-4 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#334036] hover:bg-[#F2F4EE] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] transition-colors cursor-pointer"
                >
                  Submit Village Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
