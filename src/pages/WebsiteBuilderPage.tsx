import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Eye, Upload } from 'lucide-react';
import { WorkspaceLayout } from '../components/Layout';
import { VillageSiteRenderer } from '../components/VillageSiteRenderer';
import { useStore } from '../context/StoreContext';
import type { TemplateId, VillageSettings } from '../types';

const TEMPLATES: { id: TemplateId; name: string; desc: string }[] = [
  { id: 'civic-heritage', name: 'Civic Heritage', desc: 'Clean alabaster header with structured civic grid' },
  { id: 'modern-panchayat', name: 'Modern Panchayat', desc: 'Full-width accent header with bold community focus' },
  { id: 'community-hub', name: 'Community Hub', desc: 'High-contrast dark hero block with modular feeds' }
];

const COLOR_PRESETS = ['#14532D', '#1E3A5F', '#A16207', '#0F766E', '#7C2D12'];

export const WebsiteBuilderPage: React.FC = () => {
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
    updateVillageSettings,
    uploadVillageLogo,
    t
  } = useStore();

  const availableVillages =
    user?.role === 'platform_admin'
      ? villages
      : villages.filter(v => v.id === user?.village_id);

  const [selectedVillageId, setSelectedVillageId] = useState(availableVillages[0]?.id || '');
  const [canvasOpen, setCanvasOpen] = useState(true);
  const [saving, setSaving] = useState(false);

  const activeVillage = availableVillages.find(v => v.id === selectedVillageId) || availableVillages[0];

  const [draft, setDraft] = useState<VillageSettings>(() => {
    const found = villageSettings.find(s => s.village_id === activeVillage?.id);
    return (
      found || {
        village_id: activeVillage?.id || '',
        template_id: 'civic-heritage',
        primary_color: '#14532D',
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
        primary_color: '#14532D',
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
        <div className="bg-white border border-[#E2E4DC] rounded-xl p-8 text-sm text-[#556157]">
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
        <div className="pb-6 border-b border-[#E2E4DC] flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#18201A]">{t('builder')}</h1>
            <p className="text-sm text-[#556157] mt-1">
              Customize layout, brand color, emblem, and homepage sections for{' '}
              <span className="font-mono-num font-semibold text-[#18201A]">/village/{activeVillage.slug}</span>{' '}
              ·{' '}
              <span className={draft.is_published ? 'text-[#14532D] font-semibold' : 'text-[#A16207] font-semibold'}>
                {draft.is_published ? 'Published live' : 'Saved as draft'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {availableVillages.length > 1 && (
              <select
                value={activeVillage.id}
                onChange={e => setSelectedVillageId(e.target.value)}
                className="h-9 px-3 rounded-lg border border-[#D4D8CE] bg-white text-xs font-semibold text-[#18201A]"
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
              onClick={() => setCanvasOpen(prev => !prev)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#334036] hover:bg-[#F2F4EE] cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{canvasOpen ? 'Hide Canvas' : 'Show Canvas'}</span>
            </button>

            <Link
              to={`/village/${activeVillage.slug}`}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#334036] hover:bg-[#F2F4EE]"
            >
              <span>Open Village Portal</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave(!draft.is_published)}
              className={`h-9 px-4 rounded-lg text-xs font-semibold text-white cursor-pointer transition-colors ${
                draft.is_published ? 'bg-[#A16207] hover:bg-[#854D0E]' : 'bg-[#14532D] hover:bg-[#0F3F22]'
              }`}
            >
              {draft.is_published ? t('unpublishSite') : t('publishSite')}
            </button>
          </div>
        </div>

        <div className="grid xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-5 bg-white border border-[#E2E4DC] rounded-xl p-6 space-y-6">
            <div>
              <div className="text-sm font-semibold text-[#18201A] mb-3">Layout Template</div>
              <div className="space-y-2">
                {TEMPLATES.map(tpl => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setDraft(prev => ({ ...prev, template_id: tpl.id }))}
                    className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                      draft.template_id === tpl.id
                        ? 'border-[#14532D] bg-[#EEF5F0]/70'
                        : 'border-[#E2E4DC] hover:border-[#C5CBC0]'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#18201A]">{tpl.name}</div>
                    <div className="text-xs text-[#556157] mt-0.5">{tpl.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#18201A] mb-2">
                Primary Civic Color
              </label>
              <div className="flex items-center gap-2.5 flex-wrap">
                {COLOR_PRESETS.map(hex => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setDraft(prev => ({ ...prev, primary_color: hex }))}
                    className={`w-8 h-8 rounded-md border-2 cursor-pointer ${
                      draft.primary_color === hex ? 'border-[#18201A] scale-105' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Select color ${hex}`}
                  />
                ))}
                <input
                  type="color"
                  value={draft.primary_color}
                  onChange={e => setDraft(prev => ({ ...prev, primary_color: e.target.value }))}
                  className="w-9 h-8 rounded cursor-pointer border border-[#E2E4DC]"
                  aria-label="Custom accent color"
                />
                <span className="text-xs font-mono-num text-[#556157]">{draft.primary_color}</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#18201A] mb-2">
                Village Emblem / Logo
              </label>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#D4D8CE] bg-white text-xs font-semibold text-[#334036] hover:bg-[#F2F4EE] cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Image</span>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
                <input
                  type="url"
                  value={draft.logo_url}
                  onChange={e => setDraft(prev => ({ ...prev, logo_url: e.target.value }))}
                  placeholder="Or paste https:// emblem URL"
                  className="flex-1 h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs focus:outline-none focus:border-[#14532D]"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-sm font-semibold text-[#18201A]">Homepage Sections</div>
              <label className="flex items-center gap-2.5 text-xs font-medium text-[#334036] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.homepage_sections.showHero}
                  onChange={e =>
                    setDraft(prev => ({
                      ...prev,
                      homepage_sections: { ...prev.homepage_sections, showHero: e.target.checked }
                    }))
                  }
                  className="w-4 h-4 accent-[#14532D]"
                />
                Show Welcome Banner
              </label>
              <label className="flex items-center gap-2.5 text-xs font-medium text-[#334036] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.homepage_sections.showAnnouncements}
                  onChange={e =>
                    setDraft(prev => ({
                      ...prev,
                      homepage_sections: { ...prev.homepage_sections, showAnnouncements: e.target.checked }
                    }))
                  }
                  className="w-4 h-4 accent-[#14532D]"
                />
                Show Village Announcements
              </label>
              <label className="flex items-center gap-2.5 text-xs font-medium text-[#334036] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.homepage_sections.showQuickContacts}
                  onChange={e =>
                    setDraft(prev => ({
                      ...prev,
                      homepage_sections: { ...prev.homepage_sections, showQuickContacts: e.target.checked }
                    }))
                  }
                  className="w-4 h-4 accent-[#14532D]"
                />
                Show Quick Contacts
              </label>

              <div>
                <label className="block text-xs font-semibold text-[#334036] mb-1.5" htmlFor="hero-tagline">
                  Welcome Headline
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
                  className="w-full p-2.5 rounded-lg border border-[#D4D8CE] text-xs focus:outline-none focus:border-[#14532D]"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="w-full h-10 rounded-lg bg-[#14532D] text-white text-sm font-semibold hover:bg-[#0F3F22] transition-colors cursor-pointer"
            >
              {saving ? 'Saving…' : t('saveChanges')}
            </button>
          </div>

          {canvasOpen && (
            <div className="xl:col-span-7">
              <VillageSiteRenderer
                village={activeVillage}
                settings={draft}
                busRoutes={busRoutes.filter(b => b.village_id === activeVillage.id)}
                workers={workers.filter(w => w.village_id === activeVillage.id)}
                announcements={announcements.filter(a => a.village_id === activeVillage.id)}
                jobs={jobVacancies.filter(j => j.village_id === activeVillage.id)}
                donors={bloodDonors.filter(d => d.village_id === activeVillage.id)}
                shops={shops.filter(s => s.village_id === activeVillage.id)}
                shopCategories={shopCategories}
              />
            </div>
          )}
        </div>
      </div>
    </WorkspaceLayout>
  );
};
