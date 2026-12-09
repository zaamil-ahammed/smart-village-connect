import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';
import { WorkspaceLayout } from '../components/Layout';
import { useStore } from '../context/StoreContext';

export const DirectoryPage: React.FC = () => {
  const { user, villages, villageSettings, t } = useStore();
  const [query, setQuery] = useState('');

  const filtered = villages.filter(v => {
    const q = query.toLowerCase().trim();
    return (
      !q ||
      v.name.toLowerCase().includes(q) ||
      v.district.toLowerCase().includes(q) ||
      v.slug.toLowerCase().includes(q)
    );
  });

  return (
    <WorkspaceLayout title={t('directory')}>
      <div className="space-y-6">
        <div className="pb-6 border-b border-slate-200 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{t('directory')}</h1>
            <p className="text-sm text-slate-600 mt-1">
              Browse registered villages, districts, URL slugs, and open each village&apos;s public website.
            </p>
          </div>
          <span className="text-xs font-mono-num text-slate-500">
            {filtered.length} {filtered.length === 1 ? 'village' : 'villages'}
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-3">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search by village name, district, or slug…"
            className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
            {t('noData')}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(v => {
              const vs = villageSettings.find(s => s.village_id === v.id);
              const isPublished = vs?.is_published ?? false;
              const canPreview =
                user?.role === 'platform_admin' ||
                (user?.role === 'village_admin' && user.village_id === v.id);

              return (
                <article key={v.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-base font-bold text-slate-900">{v.name}</h2>
                      <span
                        className={`text-xs font-semibold shrink-0 ${
                          isPublished ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {isPublished ? t('published') : t('draft')}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500 font-mono-num">
                      {v.district} · /village/{v.slug}
                    </div>
                    <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                      {v.description || 'No description provided yet.'}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 capitalize">
                      Template: {(vs?.template_id || 'civic-heritage').replace('-', ' ')}
                    </span>
                    {isPublished || canPreview ? (
                      <Link
                        to={`/village/${v.slug}${!isPublished ? '?preview=1' : ''}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
                      >
                        <span>{isPublished ? t('viewPublicSite') : 'Preview Draft'}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <span className="text-xs text-slate-400">Draft only</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </WorkspaceLayout>
  );
};
