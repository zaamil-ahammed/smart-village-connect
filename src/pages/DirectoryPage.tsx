import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Globe, Search } from 'lucide-react';
import { WorkspaceLayout } from '../components/Layout';
import { useStore } from '../context/StoreContext';
import { getVillageCoverImage } from '../data/villageVisuals';

export const DirectoryPage: React.FC = () => {
  const { user, villages, villageSettings, language, toggleLanguage, t } = useStore();
  const [query, setQuery] = useState('');

  const filtered = villages.filter(v => {
    const q = query.toLowerCase().trim();
    return (
      !q ||
      v.name.toLowerCase().includes(q) ||
      v.district.toLowerCase().includes(q) ||
      v.description.toLowerCase().includes(q)
    );
  });

  const content = (
    <div className="space-y-6">
      <div className="pb-6 border-b border-[#E2E4DC] flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#18201A]">{t('directory')}</h1>
          <p className="text-sm text-[#556157] mt-1">
            Browse registered villages, districts, and visit each village&apos;s official portal.
          </p>
        </div>
        <span className="text-xs font-mono-num text-[#556157]">
          {filtered.length} {filtered.length === 1 ? 'village' : 'villages'}
        </span>
      </div>

      <div className="bg-white border border-[#E2E4DC] rounded-xl p-4 flex items-center gap-3 focus-within:border-[#14532D] transition-colors">
        <Search className="w-4 h-4 text-[#556157] shrink-0" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search by village name or district…"
          className="w-full text-sm text-[#18201A] placeholder:text-[#78857A] focus:outline-none bg-transparent"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E2E4DC] rounded-xl p-10 text-center text-sm text-[#556157]">
          {t('noData')}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((v, idx) => {
            const vs = villageSettings.find(s => s.village_id === v.id);
            const isPublished = vs?.is_published ?? false;
            const canViewDraft =
              user?.role === 'platform_admin' ||
              (user?.role === 'village_admin' && user.village_id === v.id);

            return (
              <article
                key={v.id}
                className="bg-white border border-[#E2E4DC] rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#14532D]/50 transition-colors"
              >
                <div>
                  <div className="aspect-[16/9] bg-[#EEF5F0] border-b border-[#E2E4DC] overflow-hidden">
                    <img
                      src={getVillageCoverImage(v.slug, idx)}
                      alt={`${v.name} landscape`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-lg font-bold text-[#18201A]">{v.name}</h2>
                      <span
                        className={`text-xs font-semibold shrink-0 ${
                          isPublished ? 'text-[#14532D]' : 'text-[#A16207]'
                        }`}
                      >
                        {isPublished ? t('published') : t('draft')}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-[#556157] font-mono-num">
                      {v.district} District · /village/{v.slug}
                    </div>
                    <p className="mt-3 text-sm text-[#556157] leading-relaxed">
                      {v.description || 'Community profile is being updated.'}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-[#E2E4DC] bg-[#F9FAF8]/60 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#556157] capitalize">
                    {(vs?.template_id || 'civic-heritage').replace('-', ' ')}
                  </span>
                  {isPublished || canViewDraft ? (
                    <Link
                      to={`/village/${v.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] hover:underline whitespace-nowrap"
                    >
                      <span>{isPublished ? t('viewPublicSite') : 'View Draft'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <span className="text-xs text-[#78857A]">Coming soon</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F9FAF8] text-[#18201A]">
        <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur border-b border-[#E2E4DC]">
          <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
            <Link to="/" className="flex items-center gap-2.5 font-semibold text-[#18201A] whitespace-nowrap shrink-0">
              <span className="w-8 h-8 rounded-lg bg-[#14532D] text-white flex items-center justify-center text-xs font-bold">
                SV
              </span>
              <span className="font-display text-lg">{t('brand')}</span>
            </Link>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#E2E4DC] bg-white text-xs font-semibold text-[#334036] hover:bg-[#F2F4EE] cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#14532D]" />
                <span>{language === 'en' ? 'മലയാളം' : 'English'}</span>
              </button>
              <Link
                to="/login"
                className="inline-flex items-center justify-center h-9 px-4 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22]"
              >
                {t('signIn')}
              </Link>
            </div>
          </div>
        </header>
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">{content}</main>
      </div>
    );
  }

  return <WorkspaceLayout title={t('directory')}>{content}</WorkspaceLayout>;
};
