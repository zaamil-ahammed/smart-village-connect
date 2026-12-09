import React from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { VillageSiteRenderer } from '../components/VillageSiteRenderer';
import { useStore } from '../context/StoreContext';

export const PublicVillagePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const {
    user,
    villages,
    villageSettings,
    busRoutes,
    workers,
    announcements,
    jobVacancies,
    bloodDonors
  } = useStore();

  const village = villages.find(v => v.slug === slug);
  if (!village) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-slate-900">Village not found</h1>
          <p className="text-sm text-slate-600">
            No village matches the URL <span className="font-mono-num">/village/{slug}</span>.
          </p>
          <Link
            to="/directory"
            className="inline-flex items-center justify-center h-10 px-4 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
          >
            Back to Directory
          </Link>
        </div>
      </div>
    );
  }

  const settings = villageSettings.find(s => s.village_id === village.id) || {
    village_id: village.id,
    template_id: 'civic-heritage' as const,
    primary_color: '#047857',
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

  const canAdminPreview =
    user?.role === 'platform_admin' ||
    (user?.role === 'village_admin' && user.village_id === village.id);
  const previewRequested = searchParams.get('preview') === '1';

  if (!settings.is_published && !canAdminPreview) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-slate-900">{village.name} Website Is in Draft</h1>
          <p className="text-sm text-slate-600">
            This village website has not been published publicly by its administrator yet.
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center h-10 px-4 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto mb-4 flex items-center justify-between gap-4">
        <Link
          to={user ? '/directory' : '/'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{user ? 'Back to Directory' : 'Back to Platform'}</span>
        </Link>
        {!user ? (
          <Link to="/login" className="text-xs font-semibold text-emerald-700 hover:text-emerald-800">
            Sign in to submit requests &rarr;
          </Link>
        ) : (
          <Link to="/dashboard" className="text-xs font-semibold text-emerald-700 hover:text-emerald-800">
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
          isPreview={previewRequested || !settings.is_published}
        />
      </div>
    </div>
  );
};
