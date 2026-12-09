import React, { useState } from 'react';
import { Copy, RotateCcw } from 'lucide-react';
import { WorkspaceLayout } from '../components/Layout';
import { useStore } from '../context/StoreContext';
import { slugify } from '../lib/supabase';
import { SUPABASE_SQL_SCHEMA } from '../lib/supabaseSchema';

export const PlatformAdminPage: React.FC = () => {
  const {
    villages,
    villageSettings,
    createVillage,
    isSupabaseMode,
    resetDemoData,
    showToast,
    t
  } = useStore();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [district, setDistrict] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showSql, setShowSql] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await createVillage({ name, slug, district, description });
    if (!res.ok) {
      setError(res.error || 'Could not create village.');
      return;
    }
    setName('');
    setSlug('');
    setSlugTouched(false);
    setDistrict('');
    setDescription('');
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
      showToast('Copied 13-table Supabase SQL + RLS script');
    } catch {
      showToast('Copy unavailable in this browser context');
    }
  };

  return (
    <WorkspaceLayout title={t('admin')}>
      <div className="space-y-8">
        <div className="pb-6 border-b border-slate-200 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{t('admin')}</h1>
            <p className="text-sm text-slate-600 mt-1">
              Create villages, verify multi-village isolation, and inspect the external Supabase PostgreSQL + RLS schema.
            </p>
          </div>
          {!isSupabaseMode && (
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Multi-Village Test Data</span>
            </button>
          )}
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleCreate} className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
              {t('createVillage')}
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Village Name</label>
              <input
                required
                value={name}
                onChange={e => {
                  const val = e.target.value;
                  setName(val);
                  if (!slugTouched) setSlug(slugify(val));
                }}
                placeholder="e.g. Lakeside"
                className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Unique URL Slug</label>
              <input
                required
                value={slug}
                onChange={e => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="e.g. lakeside"
                className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs font-mono-num"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">District</label>
              <input
                required
                value={district}
                onChange={e => setDistrict(e.target.value)}
                placeholder="e.g. Kottayam"
                className="w-full h-9 px-3 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Short civic profile…"
                className="w-full p-2.5 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            {error && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full h-9 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
            >
              {t('createVillage')}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h2 className="text-base font-semibold text-slate-900">Registered Villages</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">Village</th>
                      <th className="py-3 px-4">URL Slug</th>
                      <th className="py-3 px-4">District</th>
                      <th className="py-3 px-4">Website</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {villages.map(v => {
                      const pub = villageSettings.find(s => s.village_id === v.id)?.is_published;
                      return (
                        <tr key={v.id}>
                          <td className="py-3 px-4 font-semibold text-slate-900">{v.name}</td>
                          <td className="py-3 px-4 font-mono-num text-xs text-slate-600">/village/{v.slug}</td>
                          <td className="py-3 px-4 text-slate-600">{v.district}</td>
                          <td className={`py-3 px-4 text-xs font-semibold ${pub ? 'text-emerald-700' : 'text-amber-700'}`}>
                            {pub ? 'Published' : 'Draft'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">External Supabase PostgreSQL &amp; RLS Script</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Status: {isSupabaseMode ? 'Connected via VITE_SUPABASE_URL' : 'Preview Store active (add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY to connect)'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSql(prev => !prev)}
                    className="h-8 px-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    {showSql ? 'Hide SQL' : 'View SQL Schema'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopySql()}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy SQL</span>
                  </button>
                </div>
              </div>

              {showSql && (
                <pre className="p-4 rounded-lg bg-slate-900 text-slate-100 text-[11px] font-mono-num overflow-x-auto max-h-80">
                  {SUPABASE_SQL_SCHEMA}
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>
    </WorkspaceLayout>
  );
};
