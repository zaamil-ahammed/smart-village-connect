import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Globe, Pencil, Plus, Search, Store, Trash2 } from 'lucide-react';
import { WorkspaceLayout } from '../components/Layout';
import { useStore } from '../context/StoreContext';
import { sanitizeUrl } from '../lib/supabase';
import type { ApprovalStatus } from '../types';

type ModuleSlug = 'bus-routes' | 'workers' | 'shops' | 'announcements' | 'jobs' | 'blood-donors';

function statusColor(status: ApprovalStatus) {
  if (status === 'approved') return 'text-[#14532D]';
  if (status === 'pending') return 'text-[#A16207]';
  return 'text-[#556157]';
}

export const CoreModulesPage: React.FC = () => {
  const { module } = useParams<{ module: ModuleSlug }>();
  const activeModule: ModuleSlug =
    module === 'workers' ||
    module === 'shops' ||
    module === 'announcements' ||
    module === 'jobs' ||
    module === 'blood-donors'
      ? module
      : 'bus-routes';

  const {
    user,
    villages,
    shopCategories,
    shops,
    busRoutes,
    workers,
    announcements,
    jobVacancies,
    bloodDonors,
    addShopCategory,
    saveShop,
    deleteShop,
    saveBusRoute,
    deleteBusRoute,
    saveWorker,
    deleteWorker,
    saveAnnouncement,
    deleteAnnouncement,
    saveJobVacancy,
    deleteJobVacancy,
    saveBloodDonor,
    deleteBloodDonor,
    toggleMyDonorConsent,
    language,
    toggleLanguage,
    t
  } = useStore();

  const isAdmin =
    !user?.is_suspended && (user?.role === 'platform_admin' || user?.role === 'village_admin');
  const isPlatformOwner = !user?.is_suspended && user?.role === 'platform_admin';
  const adminVillages = useMemo(
    () => (user?.role === 'platform_admin' ? villages : villages.filter(v => v.id === user?.village_id)),
    [user, villages]
  );

  const [viewMode, setViewMode] = useState<'public' | 'admin'>(isAdmin ? 'admin' : 'public');
  const [filterVillage, setFilterVillage] = useState('');
  const [searchText, setSearchText] = useState('');
  const [bloodGroupFilter, setBloodGroupFilter] = useState('');
  const [shopCategoryFilter, setShopCategoryFilter] = useState('all');

  // Platform Owner custom shop category form
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDetailLabel, setNewCatDetailLabel] = useState('');
  const [catError, setCatError] = useState<string | null>(null);

  // Add/Edit form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formVillageId, setFormVillageId] = useState(
    user?.village_id || villages[0]?.id || ''
  );

  const [routeName, setRouteName] = useState('');
  const [routeStop, setRouteStop] = useState('');
  const [routeSchedule, setRouteSchedule] = useState('');

  const [workerName, setWorkerName] = useState('');
  const [workerService, setWorkerService] = useState('');
  const [workerContact, setWorkerContact] = useState('');

  const [shopName, setShopName] = useState('');
  const [shopCategory, setShopCategory] = useState(shopCategories[0]?.slug || 'hotel');
  const [shopContacts, setShopContacts] = useState('');
  const [shopLocation, setShopLocation] = useState('');
  const [shopSubDetails, setShopSubDetails] = useState('');

  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annImageUrl, setAnnImageUrl] = useState('');

  const [jobTitle, setJobTitle] = useState('');
  const [jobEmployer, setJobEmployer] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [jobClosing, setJobClosing] = useState('');

  const [donorName, setDonorName] = useState(user?.full_name || '');
  const [donorGroup, setDonorGroup] = useState('O+');
  const [donorLocation, setDonorLocation] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [donorConsent, setDonorConsent] = useState(false);

  const [formStatus, setFormStatus] = useState<ApprovalStatus>('approved');

  const villageName = (id: string) => villages.find(v => v.id === id)?.name || 'Unknown';
  const categoryName = (slug: string) =>
    shopCategories.find(c => c.slug === slug)?.name || slug.replace(/_/g, ' ');
  const activeCategoryMeta =
    shopCategories.find(c => c.slug === shopCategory) || shopCategories[0];

  const canManageItem = (villageId: string) =>
    !user?.is_suspended &&
    (user?.role === 'platform_admin' || (user?.role === 'village_admin' && user.village_id === villageId));

  const clearForm = () => {
    setEditingId(null);
    setRouteName('');
    setRouteStop('');
    setRouteSchedule('');
    setWorkerName('');
    setWorkerService('');
    setWorkerContact('');
    setShopName('');
    setShopCategory(shopCategories[0]?.slug || 'hotel');
    setShopContacts('');
    setShopLocation('');
    setShopSubDetails('');
    setAnnTitle('');
    setAnnContent('');
    setAnnImageUrl('');
    setJobTitle('');
    setJobEmployer('');
    setJobDesc('');
    setJobClosing('');
    setDonorName(user?.full_name || '');
    setDonorGroup('O+');
    setDonorLocation('');
    setDonorPhone('');
    setDonorConsent(false);
    setFormStatus('approved');
  };

  const moduleMeta: Record<ModuleSlug, { title: string; subtitle: string }> = {
    'bus-routes': {
      title: t('busRoutes'),
      subtitle: 'Public village bus timetables, stops, and route status.'
    },
    workers: {
      title: t('workers'),
      subtitle: 'Verified local electricians, plumbers, carpenters, and service specialists.'
    },
    shops: {
      title: t('shops'),
      subtitle: 'Local hotels, chicken stalls, grocery stores, medical shops, and village businesses.'
    },
    announcements: {
      title: t('announcements'),
      subtitle: 'Official panchayat notices, ward meetings, and civic updates.'
    },
    jobs: {
      title: t('jobs'),
      subtitle: 'Local employment openings across village offices and local employers.'
    },
    'blood-donors': {
      title: t('bloodDonors'),
      subtitle: 'Consent-based voluntary blood donor directory with private phone protection.'
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatError(null);
    const res = await addShopCategory({ name: newCatName, detail_label: newCatDetailLabel });
    if (!res.ok) {
      setCatError(res.error || 'Could not add category.');
      return;
    }
    setNewCatName('');
    setNewCatDetailLabel('');
    setShowAddCategory(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const vid = formVillageId || adminVillages[0]?.id || villages[0]?.id || '';
    if (!vid) return;

    if (activeModule === 'bus-routes') {
      const res = await saveBusRoute({
        id: editingId || undefined,
        village_id: vid,
        route: routeName,
        stop: routeStop,
        schedule: routeSchedule,
        status: formStatus
      });
      if (res.ok) clearForm();
    } else if (activeModule === 'workers') {
      const res = await saveWorker({
        id: editingId || undefined,
        village_id: vid,
        name: workerName,
        service: workerService,
        contact: workerContact,
        publication_status: formStatus
      });
      if (res.ok) clearForm();
    } else if (activeModule === 'shops') {
      const res = await saveShop({
        id: editingId || undefined,
        village_id: vid,
        shop_name: shopName,
        category: shopCategory,
        contacts: shopContacts,
        location: shopLocation,
        subcategory_details: shopSubDetails,
        status: formStatus
      });
      if (res.ok) clearForm();
    } else if (activeModule === 'announcements') {
      const res = await saveAnnouncement({
        id: editingId || undefined,
        village_id: vid,
        title: annTitle,
        content: annContent,
        image_url: annImageUrl,
        status: formStatus
      });
      if (res.ok) clearForm();
    } else if (activeModule === 'jobs') {
      const res = await saveJobVacancy({
        id: editingId || undefined,
        village_id: vid,
        title: jobTitle,
        employer: jobEmployer,
        description: jobDesc,
        closing_date: jobClosing,
        status: formStatus
      });
      if (res.ok) clearForm();
    } else if (activeModule === 'blood-donors') {
      const res = await saveBloodDonor({
        id: editingId || undefined,
        village_id: vid,
        name: donorName,
        blood_group: donorGroup,
        location: donorLocation,
        phone: donorPhone,
        availability: true,
        consent_settings: donorConsent,
        status: isAdmin ? formStatus : 'approved'
      });
      if (res.ok) clearForm();
    }
  };

  const q = searchText.toLowerCase().trim();

  const filteredBus = busRoutes.filter(item => {
    if (viewMode === 'public' && item.status !== 'approved') return false;
    if (viewMode === 'admin' && user?.role === 'village_admin' && item.village_id !== user.village_id) return false;
    if (filterVillage && item.village_id !== filterVillage) return false;
    return !q || item.route.toLowerCase().includes(q) || item.stop.toLowerCase().includes(q);
  });

  const filteredWorkers = workers.filter(item => {
    if (viewMode === 'public' && item.publication_status !== 'approved') return false;
    if (viewMode === 'admin' && user?.role === 'village_admin' && item.village_id !== user.village_id) return false;
    if (filterVillage && item.village_id !== filterVillage) return false;
    return !q || item.name.toLowerCase().includes(q) || item.service.toLowerCase().includes(q);
  });

  const filteredShops = shops.filter(item => {
    if (viewMode === 'public' && item.status !== 'approved') return false;
    if (viewMode === 'admin' && user?.role === 'village_admin' && item.village_id !== user.village_id) return false;
    if (filterVillage && item.village_id !== filterVillage) return false;
    if (shopCategoryFilter !== 'all' && item.category !== shopCategoryFilter) return false;
    return (
      !q ||
      item.shop_name.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      (item.subcategory_details || '').toLowerCase().includes(q) ||
      categoryName(item.category).toLowerCase().includes(q)
    );
  });

  const filteredAnnouncements = announcements.filter(item => {
    if (viewMode === 'public' && item.status !== 'approved') return false;
    if (viewMode === 'admin' && user?.role === 'village_admin' && item.village_id !== user.village_id) return false;
    if (filterVillage && item.village_id !== filterVillage) return false;
    return !q || item.title.toLowerCase().includes(q) || item.content.toLowerCase().includes(q);
  });

  const filteredJobs = jobVacancies.filter(item => {
    if (viewMode === 'public' && item.status !== 'approved') return false;
    if (viewMode === 'admin' && user?.role === 'village_admin' && item.village_id !== user.village_id) return false;
    if (filterVillage && item.village_id !== filterVillage) return false;
    return !q || item.title.toLowerCase().includes(q) || item.employer.toLowerCase().includes(q);
  });

  const filteredDonors = bloodDonors.filter(item => {
    if (viewMode === 'public' && (!item.availability || !item.consent_settings || item.status !== 'approved')) return false;
    if (viewMode === 'admin' && user?.role === 'village_admin' && item.village_id !== user.village_id) return false;
    if (filterVillage && item.village_id !== filterVillage) return false;
    if (bloodGroupFilter && item.blood_group !== bloodGroupFilter) return false;
    return !q || item.name.toLowerCase().includes(q) || item.location.toLowerCase().includes(q);
  });

  const myDonorRecord = user ? bloodDonors.find(d => d.user_id === user.id) : undefined;

  const content = (
    <div className="space-y-6">
      <div className="pb-6 border-b border-[#E2E4DC] flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#18201A]">{moduleMeta[activeModule].title}</h1>
          <p className="text-sm text-[#556157] mt-1">{moduleMeta[activeModule].subtitle}</p>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-1 p-1 bg-[#F2F4EE] rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('admin')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                viewMode === 'admin' ? 'bg-white text-[#18201A]' : 'text-[#556157]'
              }`}
            >
              Manage Listings
            </button>
            <button
              type="button"
              onClick={() => setViewMode('public')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                viewMode === 'public' ? 'bg-white text-[#18201A]' : 'text-[#556157]'
              }`}
            >
              Citizen View
            </button>
          </div>
        )}
      </div>

      {/* Sub-navigation across all 6 services */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['bus-routes', t('busRoutes')],
            ['workers', t('workers')],
            ['shops', t('shops')],
            ['announcements', t('announcements')],
            ['jobs', t('jobs')],
            ['blood-donors', t('bloodDonors')]
          ] as [ModuleSlug, string][]
        ).map(([slug, label]) => (
          <Link
            key={slug}
            to={`/modules/${slug}`}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors ${
              activeModule === slug
                ? 'bg-[#14532D] text-white border-[#14532D]'
                : 'bg-white text-[#334036] border-[#E2E4DC] hover:bg-[#F2F4EE]'
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      {/* Shop Category Tabs + Platform Owner "Add Category" Button */}
      {activeModule === 'shops' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShopCategoryFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  shopCategoryFilter === 'all'
                    ? 'bg-[#18201A] text-white border-[#18201A]'
                    : 'bg-white text-[#334036] border-[#E2E4DC] hover:bg-[#F2F4EE]'
                }`}
              >
                All Categories
              </button>
              {shopCategories.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setShopCategoryFilter(cat.slug)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    shopCategoryFilter === cat.slug
                      ? 'bg-[#18201A] text-white border-[#18201A]'
                      : 'bg-white text-[#334036] border-[#E2E4DC] hover:bg-[#F2F4EE]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {isPlatformOwner && (
              <button
                type="button"
                onClick={() => {
                  setShowAddCategory(prev => !prev);
                  setCatError(null);
                }}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#14532D] bg-[#EEF5F0] text-xs font-semibold text-[#14532D] hover:bg-[#E1EFE5] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Category</span>
              </button>
            )}
          </div>

          {showAddCategory && isPlatformOwner && (
            <form
              onSubmit={handleAddCategory}
              className="bg-white border border-[#E2E4DC] rounded-xl p-4 flex flex-wrap items-end gap-3"
            >
              <div className="flex-1 min-w-[180px]">
                <label className="block text-xs font-semibold text-[#334036] mb-1">
                  New Shop Category Name
                </label>
                <input
                  required
                  value={newCatName}
                  onChange={e => setNewCatName(e.target.value)}
                  placeholder="e.g. Bakery & Snacks"
                  className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs"
                />
              </div>
              <div className="flex-1 min-w-[220px]">
                <label className="block text-xs font-semibold text-[#334036] mb-1">
                  Category Detail Field Label
                </label>
                <input
                  value={newCatDetailLabel}
                  onChange={e => setNewCatDetailLabel(e.target.value)}
                  placeholder="e.g. Baking Schedule & Specialties"
                  className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] cursor-pointer"
                >
                  Save Category
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddCategory(false)}
                  className="h-9 px-3 rounded-lg border border-[#E2E4DC] text-xs font-semibold text-[#556157] hover:bg-[#F2F4EE] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
              {catError && <p className="w-full text-xs text-red-700 font-medium">{catError}</p>}
            </form>
          )}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white border border-[#E2E4DC] rounded-xl p-4 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#556157] shrink-0" />
          <input
            type="text"
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            placeholder={`Search ${moduleMeta[activeModule].title.toLowerCase()}…`}
            className="w-full text-sm text-[#18201A] placeholder:text-[#78857A] focus:outline-none bg-transparent"
          />
        </div>
        <select
          value={filterVillage}
          onChange={e => setFilterVillage(e.target.value)}
          className="h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs bg-white text-[#18201A]"
          aria-label="Filter by village"
        >
          <option value="">All villages</option>
          {villages.map(v => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
        {activeModule === 'blood-donors' && (
          <select
            value={bloodGroupFilter}
            onChange={e => setBloodGroupFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs bg-white text-[#18201A]"
            aria-label="Filter by blood group"
          >
            <option value="">All blood groups</option>
            {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Blood Donor Self-Consent Opt-In Control */}
      {activeModule === 'blood-donors' && user && myDonorRecord && (
        <div className="bg-white border border-[#E2E4DC] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-[#18201A]">Your Donor Consent &amp; Availability</div>
            <div className="text-xs text-[#556157]">
              Control whether your profile appears in public donor search ({myDonorRecord.blood_group} · {villageName(myDonorRecord.village_id)}).
            </div>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-semibold text-[#334036] cursor-pointer">
              <input
                type="checkbox"
                checked={myDonorRecord.consent_settings}
                onChange={e => void toggleMyDonorConsent(myDonorRecord.id, 'consent_settings', e.target.checked)}
                className="w-4 h-4 accent-[#14532D]"
              />
              Consent Opt-In
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#334036] cursor-pointer">
              <input
                type="checkbox"
                checked={myDonorRecord.availability}
                onChange={e => void toggleMyDonorConsent(myDonorRecord.id, 'availability', e.target.checked)}
                className="w-4 h-4 accent-[#14532D]"
              />
              Available Now
            </label>
          </div>
        </div>
      )}

      <div className={`grid gap-6 items-start ${((isAdmin && viewMode === 'admin') || (activeModule === 'blood-donors' && user)) ? 'lg:grid-cols-12' : 'grid-cols-1'}`}>
        {/* Main List / Table */}
        <div className={((isAdmin && viewMode === 'admin') || (activeModule === 'blood-donors' && user)) ? 'lg:col-span-8' : ''}>
          <div className="bg-white border border-[#E2E4DC] rounded-xl overflow-hidden">
            {activeModule === 'bus-routes' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F9FAF8] border-b border-[#E2E4DC] text-xs font-semibold text-[#556157]">
                      <th className="py-3 px-4">Route</th>
                      <th className="py-3 px-4">Stops</th>
                      <th className="py-3 px-4">Schedule</th>
                      <th className="py-3 px-4">Village</th>
                      {viewMode === 'admin' && isAdmin && <th className="py-3 px-4">Approval</th>}
                      {viewMode === 'admin' && isAdmin && <th className="py-3 px-4">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E4DC] text-sm">
                    {filteredBus.length === 0 ? (
                      <tr><td colSpan={6} className="p-8 text-center text-[#556157]">{t('noData')}</td></tr>
                    ) : (
                      filteredBus.map(b => (
                        <tr key={b.id} className="hover:bg-[#F9FAF8]">
                          <td className="py-3 px-4 font-semibold text-[#18201A]">{b.route}</td>
                          <td className="py-3 px-4 text-[#556157]">{b.stop}</td>
                          <td className="py-3 px-4 font-mono-num text-xs text-[#334036]">{b.schedule}</td>
                          <td className="py-3 px-4 text-[#556157]">{villageName(b.village_id)}</td>
                          {viewMode === 'admin' && isAdmin && (
                            <td className="py-3 px-4">
                              <select
                                value={b.status}
                                disabled={!canManageItem(b.village_id)}
                                onChange={e => void saveBusRoute({ ...b, status: e.target.value as ApprovalStatus })}
                                className={`h-8 px-2 rounded border border-[#E2E4DC] text-xs font-semibold bg-white ${statusColor(b.status)}`}
                              >
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="unpublished">Unpublished</option>
                              </select>
                            </td>
                          )}
                          {viewMode === 'admin' && isAdmin && (
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingId(b.id);
                                    setFormVillageId(b.village_id);
                                    setRouteName(b.route);
                                    setRouteStop(b.stop);
                                    setRouteSchedule(b.schedule);
                                    setFormStatus(b.status);
                                  }}
                                  className="p-1.5 rounded hover:bg-[#F2F4EE] text-[#556157] cursor-pointer"
                                  aria-label="Edit route"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void deleteBusRoute(b.id)}
                                  className="p-1.5 rounded hover:bg-red-50 text-red-700 cursor-pointer"
                                  aria-label="Delete route"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activeModule === 'workers' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F9FAF8] border-b border-[#E2E4DC] text-xs font-semibold text-[#556157]">
                      <th className="py-3 px-4">Worker</th>
                      <th className="py-3 px-4">Service</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Village</th>
                      {viewMode === 'admin' && isAdmin && <th className="py-3 px-4">Approval</th>}
                      {viewMode === 'admin' && isAdmin && <th className="py-3 px-4">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E4DC] text-sm">
                    {filteredWorkers.length === 0 ? (
                      <tr><td colSpan={6} className="p-8 text-center text-[#556157]">{t('noData')}</td></tr>
                    ) : (
                      filteredWorkers.map(w => (
                        <tr key={w.id} className="hover:bg-[#F9FAF8]">
                          <td className="py-3 px-4 font-semibold text-[#18201A]">{w.name}</td>
                          <td className="py-3 px-4 text-[#556157]">{w.service}</td>
                          <td className="py-3 px-4 font-mono-num text-xs text-[#334036]">{w.contact}</td>
                          <td className="py-3 px-4 text-[#556157]">{villageName(w.village_id)}</td>
                          {viewMode === 'admin' && isAdmin && (
                            <td className="py-3 px-4">
                              <select
                                value={w.publication_status}
                                disabled={!canManageItem(w.village_id)}
                                onChange={e =>
                                  void saveWorker({ ...w, publication_status: e.target.value as ApprovalStatus })
                                }
                                className={`h-8 px-2 rounded border border-[#E2E4DC] text-xs font-semibold bg-white ${statusColor(w.publication_status)}`}
                              >
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="unpublished">Unpublished</option>
                              </select>
                            </td>
                          )}
                          {viewMode === 'admin' && isAdmin && (
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingId(w.id);
                                    setFormVillageId(w.village_id);
                                    setWorkerName(w.name);
                                    setWorkerService(w.service);
                                    setWorkerContact(w.contact);
                                    setFormStatus(w.publication_status);
                                  }}
                                  className="p-1.5 rounded hover:bg-[#F2F4EE] text-[#556157] cursor-pointer"
                                  aria-label="Edit worker"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void deleteWorker(w.id)}
                                  className="p-1.5 rounded hover:bg-red-50 text-red-700 cursor-pointer"
                                  aria-label="Delete worker"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {activeModule === 'shops' && (
              <div className="divide-y divide-[#E2E4DC]">
                {filteredShops.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#556157]">{t('noData')}</div>
                ) : (
                  filteredShops.map(s => (
                    <article key={s.id} className="p-5 flex flex-wrap items-start justify-between gap-4 hover:bg-[#F9FAF8]">
                      <div className="space-y-1 flex-1 min-w-[220px]">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#556157]">
                          <span className="font-semibold text-[#14532D]">{categoryName(s.category)}</span>
                          <span>·</span>
                          <span>{villageName(s.village_id)}</span>
                          <span>·</span>
                          <span className="font-mono-num">{s.contacts}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Store className="w-4 h-4 text-[#A16207] shrink-0" />
                          <h3 className="font-sans-ui text-base font-semibold text-[#18201A]">{s.shop_name}</h3>
                        </div>
                        <div className="text-xs text-[#556157]">{s.location}</div>
                        {s.subcategory_details && (
                          <p className="text-sm text-[#334036] pt-0.5">{s.subcategory_details}</p>
                        )}
                      </div>

                      {viewMode === 'admin' && isAdmin && (
                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            value={s.status}
                            disabled={!canManageItem(s.village_id)}
                            onChange={e => void saveShop({ ...s, status: e.target.value as ApprovalStatus })}
                            className={`h-8 px-2 rounded border border-[#E2E4DC] text-xs font-semibold bg-white ${statusColor(s.status)}`}
                          >
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="unpublished">Unpublished</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(s.id);
                              setFormVillageId(s.village_id);
                              setShopName(s.shop_name);
                              setShopCategory(s.category);
                              setShopContacts(s.contacts);
                              setShopLocation(s.location);
                              setShopSubDetails(s.subcategory_details || '');
                              setFormStatus(s.status);
                            }}
                            className="p-1.5 rounded hover:bg-[#F2F4EE] text-[#556157] cursor-pointer"
                            aria-label="Edit shop"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteShop(s.id)}
                            className="p-1.5 rounded hover:bg-red-50 text-red-700 cursor-pointer"
                            aria-label="Delete shop"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>
            )}

            {activeModule === 'announcements' && (
              <div className="divide-y divide-[#E2E4DC]">
                {filteredAnnouncements.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#556157]">{t('noData')}</div>
                ) : (
                  filteredAnnouncements.map(a => {
                    const safeImg = sanitizeUrl(a.image_url);
                    return (
                      <article key={a.id} className="p-5 flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1.5 flex-1 min-w-[240px]">
                          <div className="flex items-center gap-2 text-xs text-[#556157] font-mono-num">
                            <span>{villageName(a.village_id)}</span>
                            <span>·</span>
                            <span>{new Date(a.published_at).toLocaleDateString()}</span>
                            {viewMode === 'admin' && isAdmin && (
                              <>
                                <span>·</span>
                                <span className={`font-semibold capitalize ${statusColor(a.status)}`}>{a.status}</span>
                              </>
                            )}
                          </div>
                          <h3 className="font-sans-ui text-base font-semibold text-[#18201A]">{a.title}</h3>
                          <p className="text-sm text-[#556157]">{a.content}</p>
                          {safeImg && (
                            <img
                              src={safeImg}
                              alt={a.title}
                              referrerPolicy="no-referrer"
                              className="mt-2 max-h-40 rounded-lg border border-[#E2E4DC] object-cover"
                            />
                          )}
                        </div>
                        {viewMode === 'admin' && isAdmin && (
                          <div className="flex items-center gap-2 shrink-0">
                            <select
                              value={a.status}
                              disabled={!canManageItem(a.village_id)}
                              onChange={e =>
                                void saveAnnouncement({ ...a, status: e.target.value as ApprovalStatus })
                              }
                              className="h-8 px-2 rounded border border-[#E2E4DC] text-xs font-semibold bg-white"
                            >
                              <option value="pending">Pending</option>
                              <option value="approved">Approved</option>
                              <option value="unpublished">Unpublished</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(a.id);
                                setFormVillageId(a.village_id);
                                setAnnTitle(a.title);
                                setAnnContent(a.content);
                                setAnnImageUrl(a.image_url || '');
                                setFormStatus(a.status);
                              }}
                              className="p-1.5 rounded hover:bg-[#F2F4EE] text-[#556157] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void deleteAnnouncement(a.id)}
                              className="p-1.5 rounded hover:bg-red-50 text-red-700 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            )}

            {activeModule === 'jobs' && (
              <div className="divide-y divide-[#E2E4DC]">
                {filteredJobs.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#556157]">{t('noData')}</div>
                ) : (
                  filteredJobs.map(j => (
                    <article key={j.id} className="p-5 flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1 flex-1 min-w-[240px]">
                        <div className="flex items-center gap-2 text-xs text-[#556157] font-mono-num">
                          <span>{j.employer}</span>
                          <span>·</span>
                          <span>{villageName(j.village_id)}</span>
                          <span>·</span>
                          <span>Closes {j.closing_date}</span>
                        </div>
                        <h3 className="font-sans-ui text-base font-semibold text-[#18201A]">{j.title}</h3>
                        <p className="text-sm text-[#556157]">{j.description}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {user && (
                          <Link
                            to="/workflows/applications"
                            className="h-8 px-3 inline-flex items-center rounded-lg border border-[#D4D8CE] bg-white text-xs font-semibold text-[#18201A] hover:bg-[#F2F4EE]"
                          >
                            Apply Now
                          </Link>
                        )}
                        {viewMode === 'admin' && isAdmin && (
                          <>
                            <select
                              value={j.status}
                              disabled={!canManageItem(j.village_id)}
                              onChange={e =>
                                void saveJobVacancy({ ...j, status: e.target.value as ApprovalStatus })
                              }
                              className="h-8 px-2 rounded border border-[#E2E4DC] text-xs font-semibold bg-white"
                            >
                              <option value="pending">Pending</option>
                              <option value="approved">Approved</option>
                              <option value="unpublished">Unpublished</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(j.id);
                                setFormVillageId(j.village_id);
                                setJobTitle(j.title);
                                setJobEmployer(j.employer);
                                setJobDesc(j.description);
                                setJobClosing(j.closing_date);
                                setFormStatus(j.status);
                              }}
                              className="p-1.5 rounded hover:bg-[#F2F4EE] text-[#556157] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void deleteJobVacancy(j.id)}
                              className="p-1.5 rounded hover:bg-red-50 text-red-700 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </article>
                  ))
                )}
              </div>
            )}

            {activeModule === 'blood-donors' && (
              <div className="divide-y divide-[#E2E4DC]">
                {filteredDonors.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#556157]">{t('noData')}</div>
                ) : (
                  filteredDonors.map(d => (
                    <article key={d.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono-num text-sm font-bold text-[#14532D]">{d.blood_group}</span>
                          <span className="text-sm font-semibold text-[#18201A]">{d.name}</span>
                        </div>
                        <div className="text-xs text-[#556157] mt-1">
                          {villageName(d.village_id)} · {d.location} · Phone kept private
                        </div>
                      </div>
                      {viewMode === 'admin' && isAdmin && (
                        <div className="flex items-center gap-2">
                          <select
                            value={d.status}
                            disabled={!canManageItem(d.village_id)}
                            onChange={e =>
                              void saveBloodDonor({ ...d, status: e.target.value as ApprovalStatus })
                            }
                            className="h-8 px-2 rounded border border-[#E2E4DC] text-xs font-semibold bg-white"
                          >
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="unpublished">Unpublished</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => void deleteBloodDonor(d.id)}
                            className="p-1.5 rounded hover:bg-red-50 text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </article>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Reusable Add / Edit Form Panel */}
        {((isAdmin && viewMode === 'admin') || (activeModule === 'blood-donors' && user)) && (
          <form onSubmit={handleSave} className="lg:col-span-4 bg-white border border-[#E2E4DC] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E4DC] pb-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#18201A]">
                <Plus className="w-4 h-4 text-[#14532D]" />
                <span>
                  {editingId ? 'Edit Listing' : activeModule === 'blood-donors' && !isAdmin ? 'Register as Donor' : 'Add New Listing'}
                </span>
              </div>
              {editingId && (
                <button type="button" onClick={clearForm} className="text-xs text-[#556157] hover:text-[#18201A] cursor-pointer">
                  Cancel
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#334036] mb-1">Village</label>
              <select
                value={formVillageId}
                disabled={user?.role === 'village_admin'}
                onChange={e => setFormVillageId(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-[#D4D8CE] text-xs bg-white"
              >
                {(isAdmin ? adminVillages : villages).map(v => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            {activeModule === 'bus-routes' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Route Name</label>
                  <input required value={routeName} onChange={e => setRouteName(e.target.value)} placeholder="e.g. GV-02 Market Express" className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Key Stops</label>
                  <input required value={routeStop} onChange={e => setRouteStop(e.target.value)} placeholder="e.g. Panchayat -> Town Stand" className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Timings / Schedule</label>
                  <input required value={routeSchedule} onChange={e => setRouteSchedule(e.target.value)} placeholder="e.g. 07:30 · 12:00 · 17:45" className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
              </>
            )}

            {activeModule === 'workers' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Worker / Business Name</label>
                  <input required value={workerName} onChange={e => setWorkerName(e.target.value)} placeholder="e.g. Anand Electricals" className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Service Category</label>
                  <input required value={workerService} onChange={e => setWorkerService(e.target.value)} placeholder="e.g. Plumbing & Pipe Fitting" className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Contact Phone</label>
                  <input required value={workerContact} onChange={e => setWorkerContact(e.target.value)} placeholder="+91 98470 00000" className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
              </>
            )}

            {activeModule === 'shops' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Shop Name</label>
                  <input required value={shopName} onChange={e => setShopName(e.target.value)} placeholder="e.g. Annapurna Hotel" className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Category</label>
                  <select
                    value={shopCategory}
                    onChange={e => setShopCategory(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[#D4D8CE] text-xs bg-white"
                  >
                    {shopCategories.map(cat => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Contact Number</label>
                  <input required value={shopContacts} onChange={e => setShopContacts(e.target.value)} placeholder="+91 98470 51000" className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Location / Ward</label>
                  <input required value={shopLocation} onChange={e => setShopLocation(e.target.value)} placeholder="e.g. Market Junction, Ward 3" className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">
                    {activeCategoryMeta?.detail_label || 'Hours & Specialties'}
                  </label>
                  <textarea
                    rows={2}
                    value={shopSubDetails}
                    onChange={e => setShopSubDetails(e.target.value)}
                    placeholder="Opening hours, specialty items, or home delivery info…"
                    className="w-full p-2.5 rounded-lg border border-[#D4D8CE] text-xs"
                  />
                </div>
              </>
            )}

            {activeModule === 'announcements' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Title</label>
                  <input required value={annTitle} onChange={e => setAnnTitle(e.target.value)} placeholder="e.g. Ward Water Tank Cleaning" className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Content</label>
                  <textarea required rows={3} value={annContent} onChange={e => setAnnContent(e.target.value)} placeholder="Notice details…" className="w-full p-2.5 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Image URL (optional)</label>
                  <input type="url" value={annImageUrl} onChange={e => setAnnImageUrl(e.target.value)} placeholder="https://…" className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
              </>
            )}

            {activeModule === 'jobs' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Job Title</label>
                  <input required value={jobTitle} onChange={e => setJobTitle(e.target.value)} placeholder="e.g. Pump Operator" className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Employer</label>
                  <input required value={jobEmployer} onChange={e => setJobEmployer(e.target.value)} placeholder="e.g. Village Panchayat" className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Description</label>
                  <textarea rows={2} value={jobDesc} onChange={e => setJobDesc(e.target.value)} placeholder="Responsibilities…" className="w-full p-2.5 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Closing Date</label>
                  <input type="date" required value={jobClosing} onChange={e => setJobClosing(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
              </>
            )}

            {activeModule === 'blood-donors' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Donor Name</label>
                  <input required value={donorName} onChange={e => setDonorName(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#334036] mb-1">Blood Group</label>
                    <select value={donorGroup} onChange={e => setDonorGroup(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-[#D4D8CE] text-xs bg-white">
                      {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334036] mb-1">Phone (private)</label>
                    <input required value={donorPhone} onChange={e => setDonorPhone(e.target.value)} placeholder="9876543210" className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1">Ward / Location</label>
                  <input required value={donorLocation} onChange={e => setDonorLocation(e.target.value)} placeholder="Ward 4, Market Road" className="w-full h-9 px-3 rounded-lg border border-[#D4D8CE] text-xs" />
                </div>
                <label className="flex items-start gap-2 text-xs text-[#334036] cursor-pointer">
                  <input type="checkbox" required checked={donorConsent} onChange={e => setDonorConsent(e.target.checked)} className="mt-0.5 accent-[#14532D]" />
                  <span>I consent to be contacted via platform requests (phone stays hidden).</span>
                </label>
              </>
            )}

            {isAdmin && (
              <div>
                <label className="block text-xs font-semibold text-[#334036] mb-1">Publication Status</label>
                <select value={formStatus} onChange={e => setFormStatus(e.target.value as ApprovalStatus)} className="w-full h-9 px-2.5 rounded-lg border border-[#D4D8CE] text-xs bg-white">
                  <option value="approved">Approved (Live)</option>
                  <option value="pending">Pending Review</option>
                  <option value="unpublished">Unpublished</option>
                </select>
              </div>
            )}

            <button type="submit" className="w-full h-9 rounded-lg bg-[#14532D] text-white text-xs font-semibold hover:bg-[#0F3F22] transition-colors cursor-pointer">
              {editingId ? 'Update Listing' : 'Save Listing'}
            </button>
          </form>
        )}
      </div>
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

  return <WorkspaceLayout title={moduleMeta[activeModule].title}>{content}</WorkspaceLayout>;
};
