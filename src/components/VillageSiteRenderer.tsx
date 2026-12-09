import React from 'react';
import { Bus, Droplets, Megaphone, Phone, Briefcase, Wrench } from 'lucide-react';
import { sanitizeUrl } from '../lib/supabase';
import type {
  Announcement,
  BloodDonor,
  BusRoute,
  JobVacancy,
  Village,
  VillageSettings,
  Worker
} from '../types';

interface VillageSiteRendererProps {
  village: Village;
  settings: VillageSettings;
  busRoutes: BusRoute[];
  workers: Worker[];
  announcements: Announcement[];
  jobs: JobVacancy[];
  donors: BloodDonor[];
  isPreview?: boolean;
}

export const VillageSiteRenderer: React.FC<VillageSiteRendererProps> = ({
  village,
  settings,
  busRoutes,
  workers,
  announcements,
  jobs,
  donors,
  isPreview = false
}) => {
  const accent = settings.primary_color || '#047857';
  const safeLogo = sanitizeUrl(settings.logo_url);
  const { template_id, homepage_sections } = settings;

  const approvedRoutes = busRoutes.filter(r => r.status === 'approved');
  const approvedWorkers = workers.filter(w => w.publication_status === 'approved');
  const approvedAnnouncements = announcements.filter(a => a.status === 'approved');
  const approvedJobs = jobs.filter(j => j.status === 'approved');
  const approvedDonors = donors.filter(d => d.status === 'approved' && d.consent_settings && d.availability);

  const initials = village.name
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="bg-slate-50 text-slate-900 rounded-xl border border-slate-200 overflow-hidden">
      {isPreview && (
        <div className="bg-amber-50 border-b border-amber-200 px-5 py-2.5 flex items-center justify-between text-xs font-medium text-amber-900">
          <span>
            Admin Preview Mode · Showing {settings.is_published ? 'Live' : 'Unpublished Draft'} layout ({template_id.replace('-', ' ')})
          </span>
          <span className="font-mono-num">/village/{village.slug}</span>
        </div>
      )}

      {/* Template Header */}
      <header
        className={`px-6 py-5 border-b ${
          template_id === 'modern-panchayat'
            ? 'text-white border-transparent'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
        style={template_id === 'modern-panchayat' ? { backgroundColor: accent } : undefined}
      >
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {safeLogo ? (
              <img
                src={safeLogo}
                alt={`${village.name} logo`}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-lg object-cover border border-white/30 bg-white"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold"
                style={
                  template_id === 'modern-panchayat'
                    ? { backgroundColor: 'rgba(255,255,255,0.2)', color: '#FFFFFF' }
                    : { backgroundColor: accent, color: '#FFFFFF' }
                }
              >
                {initials}
              </div>
            )}
            <div>
              <div className="font-bold text-lg tracking-tight">{village.name}</div>
              <div
                className={`text-xs ${
                  template_id === 'modern-panchayat' ? 'text-white/80' : 'text-slate-500'
                }`}
              >
                {village.district} District · Official Village Portal
              </div>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-5 text-xs font-semibold">
            <a href="#announcements" className="hover:underline">Announcements</a>
            <a href="#transit" className="hover:underline">Bus Routes</a>
            <a href="#workers" className="hover:underline">Workers</a>
            <a href="#jobs" className="hover:underline">Jobs</a>
            <a href="#donors" className="hover:underline">Blood Donors</a>
          </nav>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-10 space-y-10">
        {/* Hero Section (Template-Aware) */}
        {homepage_sections.showHero && (
          <section
            className={`rounded-xl p-6 sm:p-8 border ${
              template_id === 'community-hub'
                ? 'bg-slate-900 text-white border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="text-xs font-semibold mb-2" style={{ color: template_id === 'community-hub' ? '#6EE7B7' : accent }}>
              Welcome to {village.name}
            </div>
            <h1
              className={`text-2xl sm:text-3xl font-bold tracking-tight max-w-2xl ${
                template_id === 'community-hub' ? 'text-white' : 'text-slate-900'
              }`}
            >
              {homepage_sections.heroTagline || village.description}
            </h1>
            <p
              className={`mt-3 text-sm leading-relaxed max-w-2xl ${
                template_id === 'community-hub' ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              {village.description}
            </p>
          </section>
        )}

        {/* Announcements & Quick Contacts */}
        {(homepage_sections.showAnnouncements || homepage_sections.showQuickContacts) && (
          <section
            id="announcements"
            className={`grid gap-6 ${
              homepage_sections.showAnnouncements && homepage_sections.showQuickContacts
                ? 'lg:grid-cols-3'
                : 'grid-cols-1'
            }`}
          >
            {homepage_sections.showAnnouncements && (
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-200">
                  <Megaphone className="w-4 h-4" style={{ color: accent }} />
                  <h2 className="text-base font-bold text-slate-900">Village Announcements</h2>
                </div>
                {approvedAnnouncements.length === 0 ? (
                  <p className="text-sm text-slate-500">No published announcements right now.</p>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {approvedAnnouncements.map(a => (
                      <article key={a.id} className="py-4 first:pt-0 last:pb-0">
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="text-sm font-semibold text-slate-900">{a.title}</h3>
                          <span className="text-xs font-mono-num text-slate-500 shrink-0">
                            {new Date(a.published_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm text-slate-600">{a.content}</p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {homepage_sections.showQuickContacts && (
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-200">
                  <Phone className="w-4 h-4" style={{ color: accent }} />
                  <h2 className="text-base font-bold text-slate-900">Quick Contacts</h2>
                </div>
                <div className="divide-y divide-slate-200">
                  {homepage_sections.quickContacts.map((c, idx) => (
                    <div key={idx} className="py-3 first:pt-0 last:pb-0">
                      <div className="text-xs text-slate-500">{c.label}</div>
                      <div className="text-sm font-mono-num font-semibold text-slate-900 mt-0.5">{c.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Bus Routes & Skilled Workers */}
        <section className="grid lg:grid-cols-2 gap-6">
          <div id="transit" className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-200">
              <Bus className="w-4 h-4" style={{ color: accent }} />
              <h2 className="text-base font-bold text-slate-900">Bus Routes &amp; Timings</h2>
            </div>
            {approvedRoutes.length === 0 ? (
              <p className="text-sm text-slate-500">No approved bus schedules published.</p>
            ) : (
              <div className="divide-y divide-slate-200">
                {approvedRoutes.map(r => (
                  <div key={r.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="text-sm font-semibold text-slate-900">{r.route}</div>
                    <div className="text-xs text-slate-600 mt-0.5">{r.stop}</div>
                    <div className="text-xs font-mono-num text-slate-500 mt-1">{r.schedule}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div id="workers" className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-200">
              <Wrench className="w-4 h-4" style={{ color: accent }} />
              <h2 className="text-base font-bold text-slate-900">Verified Local Workers</h2>
            </div>
            {approvedWorkers.length === 0 ? (
              <p className="text-sm text-slate-500">No approved service workers listed.</p>
            ) : (
              <div className="divide-y divide-slate-200">
                {approvedWorkers.map(w => (
                  <div key={w.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{w.name}</div>
                      <div className="text-xs text-slate-500">{w.service}</div>
                    </div>
                    <span className="text-xs font-mono-num font-medium text-slate-700">{w.contact}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Jobs & Blood Donors */}
        <section className="grid lg:grid-cols-2 gap-6">
          <div id="jobs" className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-200">
              <Briefcase className="w-4 h-4" style={{ color: accent }} />
              <h2 className="text-base font-bold text-slate-900">Local Job Vacancies</h2>
            </div>
            {approvedJobs.length === 0 ? (
              <p className="text-sm text-slate-500">No open vacancies listed.</p>
            ) : (
              <div className="divide-y divide-slate-200">
                {approvedJobs.map(j => (
                  <div key={j.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="text-sm font-semibold text-slate-900">{j.title}</div>
                      <span className="text-xs font-mono-num text-slate-500">Closes {j.closing_date}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{j.employer}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div id="donors" className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-200">
              <Droplets className="w-4 h-4" style={{ color: accent }} />
              <h2 className="text-base font-bold text-slate-900">Voluntary Blood Donors</h2>
            </div>
            {approvedDonors.length === 0 ? (
              <p className="text-sm text-slate-500">No consented donors currently available.</p>
            ) : (
              <div className="divide-y divide-slate-200">
                {approvedDonors.map(d => (
                  <div key={d.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{d.name}</div>
                      <div className="text-xs text-slate-500">{d.location} · Contact via platform</div>
                    </div>
                    <span className="text-sm font-mono-num font-bold" style={{ color: accent }}>
                      {d.blood_group}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
