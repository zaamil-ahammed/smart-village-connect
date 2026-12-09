import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Eye, Upload } from 'lucide-react';
import { WorkspaceLayout } from '../components/Layout';
import { VillageSiteRenderer } from '../components/VillageSiteRenderer';
import { useStore } from '../context/StoreContext';
import type { TemplateId, VillageSettings } from '../types';

const TEMPLATES: { id: TemplateId; name: string; desc: string }[] = [
  { id: 'civic-heritage', name: 'Civic Heritage', desc: 'Clean white header with structured civic grid' },
  { id: 'modern-panchayat', name: 'Modern Panchayat', desc: 'Full-width accent header with bold community focus' },
  { id: 'community-hub', name: 'Community Hub', desc: 'High-contrast dark hero block with modular feeds' }
];

const COLOR_PRESETS = ['#047857', '#1D4ED8', '#B45309', '#0F766E', '#4338CA'];

export const WebsiteBuilderPage: React.FC = () => {
  const {
    user,
    villages,
    villageSettings,
    busRoutes,
    workers,
    announcements,
    jobVacancies,
    bloodDonors,
    updateVillageSettings,
    uploadVillageLogo,
    t
  } = useStore();

  const availableVillages =
    user?.role === 'platform_admin'
      ? villages
      : villages.filter(v => v.id === user?.village_id);

  const [selectedVillageId, setSelectedVillageId] = useState(availableVillages[0]?.id || '');
  const [previewOpen, setPreviewOpen] = useState(true);
  const [saving, setSaving] = useState(false);

  const activeVillage = availableVillages.find(v => v.id === selectedVillageId) || availableVillages[0];

  const [draft, setDraft] = useState<VillageSettings>(() => {
    const found = villageSettings.find(s => s.village_id === activeVillage?.id);
    return (
      found || {
        village_id: activeVillage?.id || '',
        template_id: 'civic-heritage',
        primary_color: '#047857',
        logo_url: '',
        is_published: false,
        homepage_sections: {
          showHero: true,
          showAnnouncements: true,
          showQuickContacts: true,
          heroTagline: activeVillage?.description || '',
          quickContacts: [{ label: 'Village Office', value: '+91 484 000 0000' }]
        }
      }
    );
  });

  useEffect(() => {
    if (!activeVillage) return;
    const found = villageSettings.find(s => s.village_id === activeVillage.id);
    if (found) {
      setDraft(found);
    } else {
      setDraft({
        village_id: activeVillage.id,
        template_id: 'civic-heritage',
        primary_color: '#047857',
        logo_url: '',
        is_published: false,
        homepage_sections: {
          showHero: true,
          showAnnouncements: true,
          showQuickContacts: true,
          heroTagline: activeVillage.description,
          quickContacts: [{ label: 'Village Office', value: '+91 484 000 0000' }]
        }
      });
    }
  }, [activeVillage, villageSettings]);

  if (!activeVillage) {
    return (
      <WorkspaceLayout title={t('builder')}>
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-600">
          No village assigned to your account yet. Contact your Platform Administrator.
        </div>
      </WorkspaceLayout>
    );
  }

  const handleSave = async (nextPublish?: boolean) => {
    setSaving(true);
    const updated: VillageSettings = {
      ...draft,
      village_id: activeVillage.id,
      is_published: typeof nextPublish === 'boolean' ? nextPublish : draft.is_published
    };
    setDraft(updated);
    await updateVillageSettings(updated);
    setSaving(false);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await uploadVillageLogo(activeVillage.id, file);
    if (res.url) {
      setDraft(prev => ({ ...prev, logo_url: res.url || '' }));
    }
  };

  return (
    <WorkspaceLayout title={t('builder')}>
      <div className="space-y-6">
        <div className="pb-6 border-b border-slate-200 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{t('builder')}</h1>
            <p className="text-sm text-slate-600 mt-1">
              Customize template, accent color, village logo, homepage sections, and publish status for{' '}
              <span className="font-mono-num font-semibold">/village/{activeVillage.slug}</span>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {availableVillages.length > 1 && (
              <select
                value={activeVillage.id}
                onChange={e => setSelectedVillageId(e.target.value)}
                className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800"
                aria-label="Select village to customize"
              >
                {availableVillages.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() => setPreviewOpen(prev => !prev)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{previewOpen ? 'Hide Live Preview' : 'Show Live Preview'}</span>
            </button>

            <Link
              to={`/village/${activeVillage.slug}?preview=1`}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <span>Open Full Page</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave(!draft.is_published)}
              className={`h-9 px-4 rounded-lg text-xs font-semibold text-white cursor-pointer ${
                draft.is_published ? 'bg-amber-600 hover:bg-amber-700' : 'bg-emerald-700 hover:bg-emerald-800'
              }`}
            >
              {draft.is_published ? t('unpublishSite') : t('publishSite')}
            </button>
          </div>
        </div>

        <div className="grid xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div>
              <div className="text-sm font-semibold text-slate-900 mb-3">1. Template Gallery</div>
              <div className="space-y-2">
                {TEMPLATES.map(tpl => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setDraft(prev => ({ ...prev, template_id: tpl.id }))}
                    className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                      draft.template_id === tpl.id
                        ? 'border-emerald-700 bg-emerald-50/70'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-900">{tpl.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{tpl.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                2. Primary Accent Color
              </label>
              <div className="flex items-center gap-2.5 flex-wrap">
                {COLOR_PRESETS.map(hex => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setDraft(prev => ({ ...prev, primary_color: hex }))}
                    className={`w-8 h-8 rounded-md border-2 cursor-pointer ${
                      draft.primary_color === hex ? 'border-slate-900 scale-105' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Select color ${hex}`}
                  />
                ))}
                <input
                  type="color"
                  value={draft.primary_color}
                  onChange={e => setDraft(prev => ({ ...prev, primary_color: e.target.value }))}
                  className="w-9 h-8 rounded cursor-pointer border border-slate-200"
                  aria-label="Custom accent color"
                />
                <span className="text-xs font-mono-num text-slate-500">{draft.primary_color}</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                3. Village Logo
              </label>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Image</span>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
                <input
                  type="url"
                  value={draft.logo_url}
                  onChange={e => setDraft(prev => ({ ...prev, logo_url: e.target.value }))}
                  placeholder="Or paste https:// logo URL"
                  className="flex-1 h-9 px-3 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-emerald-700"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-sm font-semibold text-slate-900">4. Homepage Sections</div>
              <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.homepage_sections.showHero}
                  onChange={e =>
                    setDraft(prev => ({
                      ...prev,
                      homepage_sections: { ...prev.homepage_sections, showHero: e.target.checked }
                    }))
                  }
                  className="w-4 h-4 accent-emerald-700"
                />
                Show Hero Welcome Section
              </label>
              <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.homepage_sections.showAnnouncements}
                  onChange={e =>
                    setDraft(prev => ({
                      ...prev,
                      homepage_sections: { ...prev.homepage_sections, showAnnouncements: e.target.checked }
                    }))
                  }
                  className="w-4 h-4 accent-emerald-700"
                />
                Show Announcements Feed
              </label>
              <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.homepage_sections.showQuickContacts}
                  onChange={e =>
                    setDraft(prev => ({
                      ...prev,
                      homepage_sections: { ...prev.homepage_sections, showQuickContacts: e.target.checked }
                    }))
                  }
                  className="w-4 h-4 accent-emerald-700"
                />
                Show Quick Contacts
              </label>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="hero-tagline">
                  Hero Tagline
                </label>
                <textarea
                  id="hero-tagline"
                  rows={2}
                  value={draft.homepage_sections.heroTagline}
                  onChange={e =>
                    setDraft(prev => ({
                      ...prev,
                      homepage_sections: { ...prev.homepage_sections, heroTagline: e.target.value }
                    }))
                  }
                  className="w-full p-2.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-emerald-700"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="w-full h-10 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 cursor-pointer"
            >
              {saving ? 'Saving…' : t('saveChanges')}
            </button>
          </div>

          {previewOpen && (
            <div className="xl:col-span-7">
              <VillageSiteRenderer
                village={activeVillage}
                settings={draft}
                busRoutes={busRoutes.filter(b => b.village_id === activeVillage.id)}
                workers={workers.filter(w => w.village_id === activeVillage.id)}
                announcements={announcements.filter(a => a.village_id === activeVillage.id)}
                jobs={jobVacancies.filter(j => j.village_id === activeVillage.id)}
                donors={bloodDonors.filter(d => d.village_id === activeVillage.id)}
                isPreview
              />
            </div>
          )}
        </div>
      </div>
    </WorkspaceLayout>
  );
};
