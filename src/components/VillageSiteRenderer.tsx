import React, { useMemo, useState } from 'react';
import {
  Bell,
  Briefcase,
  Bus,
  ClipboardList,
  Droplets,
  Megaphone,
  Phone,
  Store,
  Wrench
} from 'lucide-react';
import { getVillageCoverImage } from '../data/villageVisuals';
import { sanitizeUrl } from '../lib/supabase';
import type {
  Announcement,
  BloodDonor,
  BusRoute,
  JobVacancy,
  Shop,
  ShopCategoryRecord,
  Village,
  VillageSettings,
  Worker
} from '../types';

export type CitizenActionType = 'issue' | 'booking' | 'job' | 'blood' | 'donor' | 'my-requests';

interface VillageSiteRendererProps {
  village: Village;
  settings: VillageSettings;
  busRoutes: BusRoute[];
  workers: Worker[];
  announcements: Announcement[];
  jobs: JobVacancy[];
  donors: BloodDonor[];
  shops?: Shop[];
  shopCategories?: ShopCategoryRecord[];
  onCitizenAction?: (action: CitizenActionType, prefillId?: string) => void;
}

export const VillageSiteRenderer: React.FC<VillageSiteRendererProps> = ({
  village,
  settings,
  busRoutes,
  workers,
  announcements,
  jobs,
  donors,
  shops = [],
  shopCategories = [],
  onCitizenAction
}) => {
  const accent = settings.primary_color || '#14532D';
  const safeLogo = sanitizeUrl(settings.logo_url);
  const { template_id, homepage_sections } = settings;
  const [selectedShopCat, setSelectedShopCat] = useState<string>('all');

  const approvedRoutes = busRoutes.filter(r => r.status === 'approved');
  const approvedWorkers = workers.filter(w => w.publication_status === 'approved');
  const approvedAnnouncements = announcements.filter(a => a.status === 'approved');
  const approvedJobs = jobs.filter(j => j.status === 'approved');
  const approvedDonors = donors.filter(d => d.status === 'approved' && d.consent_settings && d.availability);
  const approvedShops = shops.filter(s => s.status === 'approved');

  const categoryTabs = useMemo(() => {
    if (shopCategories.length > 0) return shopCategories;
    const seen = new Map<string, ShopCategoryRecord>();
    approvedShops.forEach(s => {
      if (!seen.has(s.category)) {
        seen.set(s.category, {
          id: s.category,
          slug: s.category,
          name: s.category.replace(/_/g, ' '),
          detail_label: 'Details',
          created_at: ''
        });
      }
    });
    return Array.from(seen.values());
  }, [shopCategories, approvedShops]);

  const groupedShops = useMemo(() => {
    const groups = new Map<string, { label: string; items: Shop[] }>();
    approvedShops.forEach(s => {
      if (selectedShopCat !== 'all' && s.category !== selectedShopCat) return;
      const cat = categoryTabs.find(c => c.slug === s.category);
      const label = cat?.name || s.category.replace(/_/g, ' ');
      const existing = groups.get(s.category);
      if (existing) existing.items.push(s);
      else groups.set(s.category, { label, items: [s] });
    });
    return Array.from(groups.entries());
  }, [approvedShops, selectedShopCat, categoryTabs]);

  const initials = village.name
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const coverImage = getVillageCoverImage(village.slug);

  return (
    <div className="bg-[#F9FAF8] text-[#18201A] rounded-xl border border-[#E2E4DC] overflow-hidden">
      {/* Template Header */}
      <header
        className={`px-6 py-5 border-b ${
          template_id === 'modern-panchayat'
            ? 'text-white border-transparent'
            : 'bg-white border-[#E2E4DC] text-[#18201A]'
        }`}
        style={template_id === 'modern-panchayat' ? { backgroundColor: accent } : undefined}
      >
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {safeLogo ? (
              <img
                src={safeLogo}
                alt={`${village.name} emblem`}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-lg object-cover border border-white/30 bg-white"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold"
                style={
                  template_id === 'modern-panchayat'
                    ? { backgroundColor: 'rgba(255,255,255,0.18)', color: '#FFFFFF' }
                    : { backgroundColor: accent, color: '#FFFFFF' }
                }
              >
                {initials}
              </div>
            )}
            <div>
              <div className="font-display font-bold text-lg tracking-tight">{village.name}</div>
              <div
                className={`text-xs ${
                  template_id === 'modern-panchayat' ? 'text-white/80' : 'text-[#556157]'
                }`}
              >
                {village.district} District · Official Village Portal
              </div>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-5 text-xs font-semibold">
            <a href="#announcements" className="hover:underline">Announcements</a>
            <a href="#transit" className="hover:underline">Bus Routes</a>
            <a href="#workers" className="hover:underline">Local Workers</a>
            <a href="#shops" className="hover:underline">Local Shops</a>
            <a href="#jobs" className="hover:underline">Job Openings</a>
            <a href="#donors" className="hover:underline">Blood Donors</a>
          </nav>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-10 space-y-10">
        {/* Hero Section (Template-Aware) */}
        {homepage_sections.showHero && (
          <section
            className={`rounded-xl overflow-hidden border ${
              template_id === 'community-hub'
                ? 'bg-[#18201A] text-white border-[#27332A]'
                : 'bg-white border-[#E2E4DC]'
            }`}
          >
            <div className="grid md:grid-cols-12 items-stretch">
              <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
                <div
                  className="text-xs font-semibold uppercase tracking-[0.1em] mb-2"
                  style={{ color: template_id === 'community-hub' ? '#A7F3D0' : accent }}
                >
                  Welcome to {village.name}
                </div>
                <h1
                  className={`text-2xl sm:text-3xl font-bold tracking-tight ${
                    template_id === 'community-hub' ? 'text-white' : 'text-[#18201A]'
                  }`}
                >
                  {homepage_sections.heroTagline || village.description}
                </h1>
                <p
                  className={`mt-3 text-sm leading-relaxed ${
                    template_id === 'community-hub' ? 'text-white/75' : 'text-[#556157]'
                  }`}
                >
                  {village.description}
                </p>
              </div>
              <div className="md:col-span-5 min-h-[200px] bg-[#EEF5F0]">
                <img
                  src={coverImage}
                  alt={`${village.name} landscape`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </section>
        )}

        {/* Citizen Services Action Bar (DFD 5.0) */}
        {onCitizenAction && (
          <section className="bg-white border border-[#E2E4DC] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-[#18201A]">Citizen Services &amp; Requests</h2>
              <p className="text-xs text-[#556157] mt-0.5">
                Report village issues, book tradespeople, apply for local openings, or coordinate blood support.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onCitizenAction('issue')}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: accent }}
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>Report Issue</span>
              </button>
              <button
                type="button"
                onClick={() => onCitizenAction('booking')}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#18201A] hover:bg-[#F2F4EE] cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Book Service</span>
              </button>
              <button
                type="button"
                onClick={() => onCitizenAction('job')}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#18201A] hover:bg-[#F2F4EE] cursor-pointer"
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Apply for Job</span>
              </button>
              <button
                type="button"
                onClick={() => onCitizenAction('blood')}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#A16207] hover:bg-[#FEFCE8] cursor-pointer"
              >
                <Droplets className="w-3.5 h-3.5" />
                <span>Request Blood</span>
              </button>
              <button
                type="button"
                onClick={() => onCitizenAction('donor')}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#14532D] hover:bg-[#EEF5F0] cursor-pointer"
              >
                <span>Register as Donor</span>
              </button>
              <button
                type="button"
                onClick={() => onCitizenAction('my-requests')}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#E2E4DC] bg-[#F9FAF8] text-xs font-semibold text-[#334036] hover:bg-[#F2F4EE] cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>My Requests &amp; Alerts</span>
              </button>
            </div>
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
              <div className="lg:col-span-2 bg-white border border-[#E2E4DC] rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#E2E4DC]">
                  <Megaphone className="w-4 h-4" style={{ color: accent }} />
                  <h2 className="text-lg font-bold text-[#18201A]">Village Announcements</h2>
                </div>
                {approvedAnnouncements.length === 0 ? (
                  <p className="text-sm text-[#556157]">No published announcements right now.</p>
                ) : (
                  <div className="divide-y divide-[#E2E4DC]">
                    {approvedAnnouncements.map(a => (
                      <article key={a.id} className="py-4 first:pt-0 last:pb-0">
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="font-sans-ui text-sm font-semibold text-[#18201A]">{a.title}</h3>
                          <span className="text-xs font-mono-num text-[#556157] shrink-0">
                            {new Date(a.published_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm text-[#556157]">{a.content}</p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {homepage_sections.showQuickContacts && (
              <div className="bg-white border border-[#E2E4DC] rounded-xl p-6">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#E2E4DC]">
                  <Phone className="w-4 h-4" style={{ color: accent }} />
                  <h2 className="text-lg font-bold text-[#18201A]">Quick Contacts</h2>
                </div>
                <div className="divide-y divide-[#E2E4DC]">
                  {homepage_sections.quickContacts.map((c, idx) => (
                    <div key={idx} className="py-3 first:pt-0 last:pb-0">
                      <div className="text-xs text-[#556157]">{c.label}</div>
                      <div className="text-sm font-mono-num font-semibold text-[#18201A] mt-0.5">{c.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Bus Routes & Skilled Workers */}
        <section className="grid lg:grid-cols-2 gap-6">
          <div id="transit" className="bg-white border border-[#E2E4DC] rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#E2E4DC]">
              <Bus className="w-4 h-4" style={{ color: accent }} />
              <h2 className="text-lg font-bold text-[#18201A]">Bus Routes &amp; Timings</h2>
            </div>
            {approvedRoutes.length === 0 ? (
              <p className="text-sm text-[#556157]">No approved bus schedules published.</p>
            ) : (
              <div className="divide-y divide-[#E2E4DC]">
                {approvedRoutes.map(r => (
                  <div key={r.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="text-sm font-semibold text-[#18201A]">{r.route}</div>
                    <div className="text-xs text-[#556157] mt-0.5">{r.stop}</div>
                    <div className="text-xs font-mono-num text-[#334036] mt-1">{r.schedule}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div id="workers" className="bg-white border border-[#E2E4DC] rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#E2E4DC]">
              <Wrench className="w-4 h-4" style={{ color: accent }} />
              <h2 className="text-lg font-bold text-[#18201A]">Verified Local Workers</h2>
            </div>
            {approvedWorkers.length === 0 ? (
              <p className="text-sm text-[#556157]">No approved service workers listed.</p>
            ) : (
              <div className="divide-y divide-[#E2E4DC]">
                {approvedWorkers.map(w => (
                  <div key={w.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-[#18201A]">{w.name}</div>
                      <div className="text-xs text-[#556157]">{w.service} · <span className="font-mono-num">{w.contact}</span></div>
                    </div>
                    {onCitizenAction ? (
                      <button
                        type="button"
                        onClick={() => onCitizenAction('booking', w.id)}
                        className="h-8 px-3 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#14532D] hover:bg-[#EEF5F0] shrink-0 cursor-pointer"
                      >
                        Book
                      </button>
                    ) : (
                      <span className="text-xs font-mono-num font-medium text-[#334036]">{w.contact}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Local Shops Grouped by Category (DFD 4.6.5) */}
        <section id="shops" className="bg-white border border-[#E2E4DC] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E4DC]">
            <div className="flex items-center gap-2">
              <Store className="w-4 h-4" style={{ color: accent }} />
              <h2 className="text-lg font-bold text-[#18201A]">Local Shops &amp; Essentials</h2>
            </div>
            {categoryTabs.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedShopCat('all')}
                  className={`h-7 px-2.5 rounded text-xs font-semibold cursor-pointer transition-colors ${
                    selectedShopCat === 'all'
                      ? 'text-white'
                      : 'bg-[#F9FAF8] text-[#556157] border border-[#E2E4DC] hover:text-[#18201A]'
                  }`}
                  style={selectedShopCat === 'all' ? { backgroundColor: accent } : undefined}
                >
                  All
                </button>
                {categoryTabs.map(cat => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => setSelectedShopCat(cat.slug)}
                    className={`h-7 px-2.5 rounded text-xs font-semibold cursor-pointer transition-colors ${
                      selectedShopCat === cat.slug
                        ? 'text-white'
                        : 'bg-[#F9FAF8] text-[#556157] border border-[#E2E4DC] hover:text-[#18201A]'
                    }`}
                    style={selectedShopCat === cat.slug ? { backgroundColor: accent } : undefined}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {groupedShops.length === 0 ? (
            <p className="text-sm text-[#556157]">No approved local shops listed in this category.</p>
          ) : (
            <div className="space-y-6">
              {groupedShops.map(([catSlug, group]) => (
                <div key={catSlug} className="space-y-2.5">
                  <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[#556157]">
                    {group.label}
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {group.items.map(shop => (
                      <div key={shop.id} className="border border-[#E2E4DC] rounded-lg p-3.5 bg-[#F9FAF8]/50">
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-sm font-semibold text-[#18201A]">{shop.shop_name}</div>
                          <span className="text-xs font-mono-num text-[#334036] shrink-0">{shop.contacts}</span>
                        </div>
                        <div className="text-xs text-[#556157] mt-1">{shop.location}</div>
                        {shop.subcategory_details && (
                          <div className="text-xs text-[#334036] mt-1.5">{shop.subcategory_details}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Jobs & Blood Donors */}
        <section className="grid lg:grid-cols-2 gap-6">
          <div id="jobs" className="bg-white border border-[#E2E4DC] rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#E2E4DC]">
              <Briefcase className="w-4 h-4" style={{ color: accent }} />
              <h2 className="text-lg font-bold text-[#18201A]">Local Job Openings</h2>
            </div>
            {approvedJobs.length === 0 ? (
              <p className="text-sm text-[#556157]">No open vacancies listed.</p>
            ) : (
              <div className="divide-y divide-[#E2E4DC]">
                {approvedJobs.map(j => (
                  <div key={j.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#18201A] truncate">{j.title}</div>
                      <div className="text-xs text-[#556157] mt-0.5">
                        {j.employer} · <span className="font-mono-num">Closes {j.closing_date}</span>
                      </div>
                    </div>
                    {onCitizenAction && (
                      <button
                        type="button"
                        onClick={() => onCitizenAction('job', j.id)}
                        className="h-8 px-3 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#14532D] hover:bg-[#EEF5F0] shrink-0 cursor-pointer"
                      >
                        Apply
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div id="donors" className="bg-white border border-[#E2E4DC] rounded-xl p-6">
            <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[#E2E4DC]">
              <div className="flex items-center gap-2">
                <Droplets className="w-4 h-4" style={{ color: accent }} />
                <h2 className="text-lg font-bold text-[#18201A]">Voluntary Blood Donors</h2>
              </div>
              {onCitizenAction && (
                <button
                  type="button"
                  onClick={() => onCitizenAction('blood')}
                  className="text-xs font-semibold text-[#A16207] hover:underline cursor-pointer"
                >
                  Request Blood
                </button>
              )}
            </div>
            {approvedDonors.length === 0 ? (
              <p className="text-sm text-[#556157]">No consented donors currently available.</p>
            ) : (
              <div className="divide-y divide-[#E2E4DC]">
                {approvedDonors.map(d => (
                  <div key={d.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-[#18201A]">{d.name}</div>
                      <div className="text-xs text-[#556157]">{d.location} · Contact via platform</div>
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
