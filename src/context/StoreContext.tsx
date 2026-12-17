import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEMO_ACCOUNTS,
  SEED_ANNOUNCEMENTS,
  SEED_BLOOD_REQUESTS,
  SEED_BUS_ROUTES,
  SEED_DONORS,
  SEED_ISSUES,
  SEED_JOB_APPLICATIONS,
  SEED_JOBS,
  SEED_NOTIFICATIONS,
  SEED_SERVICE_BOOKINGS,
  SEED_SHOP_CATEGORIES,
  SEED_SHOPS,
  SEED_VILLAGES,
  SEED_VILLAGE_REQUESTS,
  SEED_VILLAGE_SETTINGS,
  SEED_WORKERS
} from '../data/seedData';
import { TRANSLATIONS, type Language } from '../i18n/translations';
import { isSupabaseConfigured, sanitizeUrl, slugify, supabase } from '../lib/supabase';
import type {
  Announcement,
  ApplicationStatus,
  ApprovalStatus,
  BloodDonor,
  BloodRequest,
  BloodRequestStatus,
  BookingStatus,
  BusRoute,
  CommunityIssue,
  DemoAccount,
  IssueStatus,
  JobApplication,
  JobVacancy,
  NotificationItem,
  Profile,
  ServiceBooking,
  Shop,
  ShopCategoryRecord,
  UserRole,
  Village,
  VillageRequest,
  VillageSettings,
  Worker
} from '../types';

const STORE_KEY = 'svc_platform_v3_state';
const SESSION_KEY = 'svc_platform_v3_session';
const LANG_KEY = 'svc_platform_lang';

interface PersistedState {
  accounts: DemoAccount[];
  remoteProfiles: Profile[];
  villages: Village[];
  villageRequests: VillageRequest[];
  villageSettings: VillageSettings[];
  shopCategories: ShopCategoryRecord[];
  shops: Shop[];
  busRoutes: BusRoute[];
  workers: Worker[];
  announcements: Announcement[];
  jobVacancies: JobVacancy[];
  bloodDonors: BloodDonor[];
  issues: CommunityIssue[];
  bloodRequests: BloodRequest[];
  jobApplications: JobApplication[];
  serviceBookings: ServiceBooking[];
  notifications: NotificationItem[];
}

function getDefaultState(): PersistedState {
  return {
    accounts: DEMO_ACCOUNTS,
    remoteProfiles: [],
    villages: SEED_VILLAGES,
    villageRequests: SEED_VILLAGE_REQUESTS,
    villageSettings: SEED_VILLAGE_SETTINGS,
    shopCategories: SEED_SHOP_CATEGORIES,
    shops: SEED_SHOPS,
    busRoutes: SEED_BUS_ROUTES,
    workers: SEED_WORKERS,
    announcements: SEED_ANNOUNCEMENTS,
    jobVacancies: SEED_JOBS,
    bloodDonors: SEED_DONORS,
    issues: SEED_ISSUES,
    bloodRequests: SEED_BLOOD_REQUESTS,
    jobApplications: SEED_JOB_APPLICATIONS,
    serviceBookings: SEED_SERVICE_BOOKINGS,
    notifications: SEED_NOTIFICATIONS
  };
}

function getInitialState(): PersistedState {
  const defaults = getDefaultState();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        ...defaults,
        ...parsed,
        accounts: parsed.accounts?.length ? parsed.accounts : defaults.accounts,
        villages: parsed.villages?.length ? parsed.villages : defaults.villages,
        villageRequests: parsed.villageRequests ?? defaults.villageRequests,
        villageSettings: parsed.villageSettings?.length ? parsed.villageSettings : defaults.villageSettings,
        shopCategories: parsed.shopCategories?.length ? parsed.shopCategories : defaults.shopCategories,
        shops: parsed.shops ?? defaults.shops
      };
    }
  } catch {
    // Fallback to clean defaults
  }
  return defaults;
}

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface StoreContextValue {
  user: Profile | null;
  loading: boolean;
  isSupabaseMode: boolean;
  language: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
  toast: string | null;
  showToast: (msg: string) => void;
  signIn: (email: string, password: string) => Promise<ActionResult>;
  signUp: (payload: {
    email: string;
    password: string;
    full_name: string;
    role: UserRole;
    village_id: string | null;
  }) => Promise<ActionResult>;
  signOut: () => Promise<void>;
  profiles: Profile[];
  villages: Village[];
  villageRequests: VillageRequest[];
  villageSettings: VillageSettings[];
  shopCategories: ShopCategoryRecord[];
  shops: Shop[];
  busRoutes: BusRoute[];
  workers: Worker[];
  announcements: Announcement[];
  jobVacancies: JobVacancy[];
  bloodDonors: BloodDonor[];
  issues: CommunityIssue[];
  bloodRequests: BloodRequest[];
  jobApplications: JobApplication[];
  serviceBookings: ServiceBooking[];
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  createVillage: (payload: {
    name: string;
    slug: string;
    district: string;
    description: string;
  }) => Promise<ActionResult>;
  submitVillageRequest: (payload: {
    village_name: string;
    district: string;
    requester_name: string;
    requester_contact: string;
    reason: string;
  }) => Promise<ActionResult>;
  reviewVillageRequest: (id: string, decision: 'Approved' | 'Declined') => Promise<ActionResult>;
  appointVillageAdmin: (profileId: string, villageId: string) => Promise<ActionResult>;
  toggleAdminSuspension: (profileId: string, suspend: boolean) => Promise<ActionResult>;
  updateVillageSettings: (settings: VillageSettings) => Promise<ActionResult>;
  uploadVillageLogo: (villageId: string, file: File) => Promise<{ url?: string; error?: string }>;
  addShopCategory: (payload: { name: string; detail_label: string }) => Promise<ActionResult>;
  saveShop: (item: Omit<Shop, 'id'> & { id?: string }) => Promise<ActionResult>;
  deleteShop: (id: string) => Promise<ActionResult>;
  saveBusRoute: (item: Omit<BusRoute, 'id'> & { id?: string }) => Promise<ActionResult>;
  deleteBusRoute: (id: string) => Promise<ActionResult>;
  saveWorker: (item: Omit<Worker, 'id'> & { id?: string }) => Promise<ActionResult>;
  deleteWorker: (id: string) => Promise<ActionResult>;
  saveAnnouncement: (item: Omit<Announcement, 'id' | 'published_at'> & { id?: string; published_at?: string }) => Promise<ActionResult>;
  deleteAnnouncement: (id: string) => Promise<ActionResult>;
  saveJobVacancy: (item: Omit<JobVacancy, 'id'> & { id?: string }) => Promise<ActionResult>;
  deleteJobVacancy: (id: string) => Promise<ActionResult>;
  saveBloodDonor: (item: Omit<BloodDonor, 'id'> & { id?: string }) => Promise<ActionResult>;
  deleteBloodDonor: (id: string) => Promise<ActionResult>;
  toggleMyDonorConsent: (donorId: string, field: 'availability' | 'consent_settings', value: boolean) => Promise<ActionResult>;
  submitIssue: (payload: { village_id: string; title: string; category: string; description: string }) => Promise<ActionResult>;
  updateIssueStatus: (id: string, status: IssueStatus) => Promise<ActionResult>;
  submitBloodRequest: (payload: { village_id: string; blood_group: string; urgency: BloodRequest['urgency']; notes: string }) => Promise<ActionResult>;
  updateBloodRequestStatus: (id: string, status: BloodRequestStatus) => Promise<ActionResult>;
  raiseEmergencyBloodRequest: (requestId: string) => Promise<ActionResult>;
  reviewEmergencyBloodRequest: (
    requestId: string,
    decision: 'Approved' | 'Rejected',
    sharedDonorIds?: string[]
  ) => Promise<ActionResult>;
  respondToBloodRequest: (requestId: string, decision: 'Accepted' | 'Declined') => Promise<ActionResult>;
  applyForJob: (payload: { vacancy_id: string; village_id: string; resume_url: string; cover_note: string }) => Promise<ActionResult>;
  updateApplicationStatus: (id: string, status: ApplicationStatus) => Promise<ActionResult>;
  bookService: (payload: { village_id: string; provider_id: string; service: string; requested_time: string; notes: string }) => Promise<ActionResult>;
  updateBookingStatus: (id: string, status: BookingStatus) => Promise<ActionResult>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(getInitialState);
  const [user, setUser] = useState<Profile | null>(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as Profile) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'ml' ? 'ml' : 'en';
  });
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    }
  }, [state]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
      else localStorage.removeItem(SESSION_KEY);
    }
  }, [user]);

  const toggleLanguage = useCallback(() => {
    setLanguage(prev => {
      const next = prev === 'en' ? 'ml' : 'en';
      localStorage.setItem(LANG_KEY, next);
      return next;
    });
  }, []);

  const t = useCallback(
    (key: string) => TRANSLATIONS[language][key] || TRANSLATIONS.en[key] || key,
    [language]
  );

  const hydrateFromSupabase = useCallback(async (uid: string | null) => {
    if (!supabase) return;
    try {
      const [
        vRes,
        vrRes,
        vsRes,
        scRes,
        shRes,
        brRes,
        wRes,
        aRes,
        jRes,
        dRes,
        iRes,
        breqRes,
        jaRes,
        sbRes,
        nRes,
        profRes
      ] = await Promise.all([
        supabase.from('villages').select('*').order('created_at', { ascending: true }),
        supabase.from('village_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('village_settings').select('*'),
        supabase.from('shop_categories').select('*').order('created_at', { ascending: true }),
        supabase.from('shops').select('*'),
        supabase.from('bus_routes').select('*'),
        supabase.from('workers').select('*'),
        supabase.from('announcements').select('*').order('published_at', { ascending: false }),
        supabase.from('job_vacancies').select('*').order('closing_date', { ascending: true }),
        supabase.from('blood_donors').select('*'),
        supabase.from('community_issues').select('*').order('created_at', { ascending: false }),
        supabase.from('blood_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('job_applications').select('*').order('applied_at', { ascending: false }),
        supabase.from('service_bookings').select('*'),
        uid
          ? supabase.from('notifications').select('*').eq('recipient_id', uid).order('timestamp', { ascending: false })
          : Promise.resolve({ data: [] as NotificationItem[] }),
        uid
          ? supabase.from('profiles').select('*').order('created_at', { ascending: true })
          : Promise.resolve({ data: [] as Profile[] })
      ]);

      setState(prev => ({
        ...prev,
        villages: (vRes.data as Village[]) || prev.villages,
        villageRequests: (vrRes.data as VillageRequest[]) || prev.villageRequests,
        villageSettings: (vsRes.data as VillageSettings[]) || prev.villageSettings,
        shopCategories:
          (scRes.data as ShopCategoryRecord[])?.length
            ? (scRes.data as ShopCategoryRecord[])
            : prev.shopCategories,
        shops: (shRes.data as Shop[]) || prev.shops,
        busRoutes: (brRes.data as BusRoute[]) || prev.busRoutes,
        workers: (wRes.data as Worker[]) || prev.workers,
        announcements: (aRes.data as Announcement[]) || prev.announcements,
        jobVacancies: (jRes.data as JobVacancy[]) || prev.jobVacancies,
        bloodDonors: (dRes.data as BloodDonor[]) || prev.bloodDonors,
        issues: (iRes.data as CommunityIssue[]) || prev.issues,
        bloodRequests: (breqRes.data as BloodRequest[]) || prev.bloodRequests,
        jobApplications: (jaRes.data as JobApplication[]) || prev.jobApplications,
        serviceBookings: (sbRes.data as ServiceBooking[]) || prev.serviceBookings,
        notifications: (nRes.data as NotificationItem[]) || [],
        remoteProfiles: (profRes.data as Profile[]) || prev.remoteProfiles
      }));
    } catch (err) {
      console.error('Supabase hydration failed:', err);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;
    const syncAuth = async () => {
      const { data } = await supabase!.auth.getSession();
      const authUser = data.session?.user;
      if (authUser && mounted) {
        const { data: profile } = await supabase!
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single();
        if (profile && mounted) setUser(profile as Profile);
        await hydrateFromSupabase(authUser.id);
      } else if (mounted) {
        setUser(null);
        await hydrateFromSupabase(null);
      }
      if (mounted) setLoading(false);
    };

    syncAuth();

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setUser(null);
        void hydrateFromSupabase(null);
        return;
      }
      void (async () => {
        const { data: profile } = await supabase!
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        if (profile && mounted) setUser(profile as Profile);
        await hydrateFromSupabase(session.user.id);
      })();
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [hydrateFromSupabase]);

  useEffect(() => {
    if (!supabase || !user) return;
    const channel = supabase
      .channel(`notifications:${user.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `recipient_id=eq.${user.id}` },
        payload => {
          const item = payload.new as NotificationItem;
          setState(prev => ({
            ...prev,
            notifications: [item, ...prev.notifications]
          }));
          showToast(item.message);
        }
      )
      .subscribe();

    return () => {
      void supabase!.removeChannel(channel);
    };
  }, [user, showToast]);

  const profiles: Profile[] = useMemo(() => {
    if (isSupabaseConfigured) return state.remoteProfiles;
    return state.accounts.map(({ password: _pw, ...prof }) => prof);
  }, [state.accounts, state.remoteProfiles]);

  const pushNotification = useCallback(
    async (recipientId: string, villageId: string, eventType: NotificationItem['event_type'], message: string) => {
      const note: NotificationItem = {
        id: 'n-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        recipient_id: recipientId,
        village_id: villageId,
        event_type: eventType,
        message,
        read_status: false,
        timestamp: new Date().toISOString()
      };
      if (supabase) {
        await supabase.from('notifications').insert({
          recipient_id: recipientId,
          village_id: villageId,
          event_type: eventType,
          message,
          read_status: false
        });
      }
      setState(prev => ({
        ...prev,
        notifications: [note, ...prev.notifications]
      }));
    },
    []
  );

  const canManageVillage = useCallback(
    (villageId: string): boolean => {
      if (!user || user.is_suspended) return false;
      if (user.role === 'platform_admin') return true;
      if (user.role === 'village_admin' && user.village_id === villageId) return true;
      return false;
    },
    [user]
  );

  const signIn = useCallback(
    async (email: string, password: string): Promise<ActionResult> => {
      const cleanEmail = email.trim().toLowerCase();
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) return { ok: false, error: error.message };
        if (data.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();
          if ((profile as Profile | null)?.is_suspended) {
            await supabase.auth.signOut();
            return {
              ok: false,
              error: 'Your administrator access is currently suspended. Contact the Platform Owner.'
            };
          }
        }
        showToast('Signed in successfully');
        return { ok: true };
      }

      const found = state.accounts.find(a => a.email.toLowerCase() === cleanEmail && a.password === password);
      if (!found) return { ok: false, error: 'Invalid email or password.' };
      if (found.is_suspended) {
        return {
          ok: false,
          error: 'Your administrator access is currently suspended. Contact the Platform Owner.'
        };
      }
      const { password: _pw, ...profile } = found;
      setUser(profile);
      showToast(`Signed in as ${profile.full_name}`);
      return { ok: true };
    },
    [state.accounts, showToast]
  );

  const signUp = useCallback(
    async (payload: {
      email: string;
      password: string;
      full_name: string;
      role: UserRole;
      village_id: string | null;
    }): Promise<ActionResult> => {
      const cleanEmail = payload.email.trim().toLowerCase();
      if (!cleanEmail || !payload.password || !payload.full_name.trim()) {
        return { ok: false, error: 'All fields are required.' };
      }
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: payload.password
        });
        if (error) return { ok: false, error: error.message };
        if (data.user) {
          const { error: profErr } = await supabase.from('profiles').insert({
            id: data.user.id,
            email: cleanEmail,
            full_name: payload.full_name.trim(),
            role: payload.role,
            village_id: payload.village_id,
            is_suspended: false
          });
          if (profErr) return { ok: false, error: profErr.message };
        }
        showToast('Account created');
        return { ok: true };
      }

      if (state.accounts.some(a => a.email.toLowerCase() === cleanEmail)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const newAcc: DemoAccount = {
        id: 'u-' + Date.now(),
        email: cleanEmail,
        password: payload.password,
        full_name: payload.full_name.trim(),
        role: payload.role,
        village_id: payload.village_id,
        is_suspended: false,
        created_at: new Date().toISOString()
      };
      const { password: _pw, ...profile } = newAcc;
      setState(prev => ({ ...prev, accounts: [...prev.accounts, newAcc] }));
      setUser(profile);
      showToast('Account created and signed in');
      return { ok: true };
    },
    [state.accounts, showToast]
  );

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    showToast('Signed out');
  }, [showToast]);

  const createVillage = useCallback(
    async (payload: { name: string; slug: string; district: string; description: string }): Promise<ActionResult> => {
      if (!user || user.role !== 'platform_admin') {
        return { ok: false, error: 'Only Platform Owners can register villages.' };
      }
      const cleanSlug = slugify(payload.slug || payload.name);
      if (!payload.name.trim() || !payload.district.trim() || !cleanSlug) {
        return { ok: false, error: 'Name, district, and web address are required.' };
      }
      if (state.villages.some(v => v.slug === cleanSlug)) {
        return { ok: false, error: `Web address "${cleanSlug}" already exists.` };
      }

      const newVillage: Village = {
        id: 'v-' + Date.now(),
        name: payload.name.trim(),
        slug: cleanSlug,
        district: payload.district.trim(),
        description: payload.description.trim(),
        created_by: user.id,
        created_at: new Date().toISOString()
      };
      const defaultSettings: VillageSettings = {
        village_id: newVillage.id,
        template_id: 'civic-heritage',
        primary_color: '#14532D',
        logo_url: '',
        is_published: false,
        homepage_sections: {
          showHero: true,
          showAnnouncements: true,
          showQuickContacts: true,
          heroTagline: `Official civic website for ${newVillage.name}.`,
          quickContacts: [{ label: 'Village Office', value: '+91 484 000 0000' }]
        }
      };

      if (supabase) {
        const { data, error } = await supabase
          .from('villages')
          .insert({
            name: newVillage.name,
            slug: newVillage.slug,
            district: newVillage.district,
            description: newVillage.description,
            created_by: user.id
          })
          .select()
          .single();
        if (error) return { ok: false, error: error.message };
        const created = data as Village;
        await supabase.from('village_settings').insert({ ...defaultSettings, village_id: created.id });
        await hydrateFromSupabase(user.id);
      } else {
        setState(prev => ({
          ...prev,
          villages: [...prev.villages, newVillage],
          villageSettings: [...prev.villageSettings, defaultSettings]
        }));
      }
      showToast(`Village "${newVillage.name}" registered`);
      return { ok: true };
    },
    [user, state.villages, hydrateFromSupabase, showToast]
  );

  const submitVillageRequest = useCallback(
    async (payload: {
      village_name: string;
      district: string;
      requester_name: string;
      requester_contact: string;
      reason: string;
    }): Promise<ActionResult> => {
      if (!payload.village_name.trim() || !payload.district.trim() || !payload.requester_name.trim() || !payload.requester_contact.trim()) {
        return { ok: false, error: 'Please complete all required fields.' };
      }
      const row: VillageRequest = {
        id: 'vr-' + Date.now(),
        village_name: payload.village_name.trim(),
        district: payload.district.trim(),
        requester_name: payload.requester_name.trim(),
        requester_contact: payload.requester_contact.trim(),
        reason: payload.reason.trim(),
        status: 'Pending',
        created_at: new Date().toISOString()
      };
      if (supabase) {
        const { error } = await supabase.from('village_requests').insert({
          village_name: row.village_name,
          district: row.district,
          requester_name: row.requester_name,
          requester_contact: row.requester_contact,
          reason: row.reason,
          status: 'Pending'
        });
        if (error) return { ok: false, error: error.message };
      } else {
        setState(prev => ({ ...prev, villageRequests: [row, ...prev.villageRequests] }));
      }
      const platformOwner = profiles.find(p => p.role === 'platform_admin');
      if (platformOwner && state.villages[0]) {
        await pushNotification(
          platformOwner.id,
          state.villages[0].id,
          'system',
          `New village portal request received for ${row.village_name} (${row.district}) from ${row.requester_name}.`
        );
      }
      showToast(`Village request for "${row.village_name}" submitted`);
      return { ok: true };
    },
    [profiles, state.villages, pushNotification, showToast]
  );

  const reviewVillageRequest = useCallback(
    async (id: string, decision: 'Approved' | 'Declined'): Promise<ActionResult> => {
      if (!user || user.role !== 'platform_admin') {
        return { ok: false, error: 'Only Platform Owners can review village requests.' };
      }
      const target = state.villageRequests.find(r => r.id === id);
      if (!target) return { ok: false, error: 'Request not found.' };

      if (decision === 'Approved') {
        const createRes = await createVillage({
          name: target.village_name,
          slug: slugify(target.village_name),
          district: target.district,
          description: target.reason || `${target.village_name} community portal in ${target.district} District.`
        });
        if (!createRes.ok) return createRes;
      }

      if (supabase) {
        const { error } = await supabase.from('village_requests').update({ status: decision }).eq('id', id);
        if (error) return { ok: false, error: error.message };
      }
      setState(prev => ({
        ...prev,
        villageRequests: prev.villageRequests.map(r => (r.id === id ? { ...r, status: decision } : r))
      }));
      showToast(`Village request ${decision.toLowerCase()}`);
      return { ok: true };
    },
    [user, state.villageRequests, createVillage, showToast]
  );

  const appointVillageAdmin = useCallback(
    async (profileId: string, villageId: string): Promise<ActionResult> => {
      if (!user || user.role !== 'platform_admin') {
        return { ok: false, error: 'Only Platform Owners can appoint Village Admins.' };
      }
      const village = state.villages.find(v => v.id === villageId);
      if (!village) return { ok: false, error: 'Selected village not found.' };

      if (supabase) {
        const { error } = await supabase
          .from('profiles')
          .update({ role: 'village_admin', village_id: villageId, is_suspended: false })
          .eq('id', profileId);
        if (error) return { ok: false, error: error.message };
        await hydrateFromSupabase(user.id);
      } else {
        setState(prev => ({
          ...prev,
          accounts: prev.accounts.map(a =>
            a.id === profileId ? { ...a, role: 'village_admin', village_id: villageId, is_suspended: false } : a
          )
        }));
      }
      await pushNotification(
        profileId,
        villageId,
        'system',
        `You have been appointed as Village Administrator for ${village.name}.`
      );
      showToast(`Village Admin appointed for ${village.name}`);
      return { ok: true };
    },
    [user, state.villages, hydrateFromSupabase, pushNotification, showToast]
  );

  const toggleAdminSuspension = useCallback(
    async (profileId: string, suspend: boolean): Promise<ActionResult> => {
      if (!user || user.role !== 'platform_admin') {
        return { ok: false, error: 'Only Platform Owners can suspend or restore admins.' };
      }
      if (profileId === user.id) {
        return { ok: false, error: 'You cannot suspend your own Platform Owner account.' };
      }

      const target = profiles.find(p => p.id === profileId);
      if (!target) return { ok: false, error: 'User profile not found.' };

      if (supabase) {
        const { error } = await supabase
          .from('profiles')
          .update({ is_suspended: suspend })
          .eq('id', profileId);
        if (error) return { ok: false, error: error.message };
        await hydrateFromSupabase(user.id);
      } else {
        setState(prev => ({
          ...prev,
          accounts: prev.accounts.map(a => (a.id === profileId ? { ...a, is_suspended: suspend } : a))
        }));
      }
      if (target.village_id) {
        await pushNotification(
          profileId,
          target.village_id,
          'system',
          suspend
            ? 'Your Village Administrator access has been temporarily suspended.'
            : 'Your Village Administrator access has been restored.'
        );
      }
      showToast(suspend ? `Suspended ${target.full_name}` : `Restored ${target.full_name}`);
      return { ok: true };
    },
    [user, profiles, hydrateFromSupabase, pushNotification, showToast]
  );

  const updateVillageSettings = useCallback(
    async (settings: VillageSettings): Promise<ActionResult> => {
      if (!canManageVillage(settings.village_id)) {
        return { ok: false, error: 'You do not have permission to edit this village website.' };
      }
      const cleanSettings: VillageSettings = {
        ...settings,
        logo_url: sanitizeUrl(settings.logo_url)
      };

      if (supabase) {
        const { error } = await supabase.from('village_settings').upsert(cleanSettings, { onConflict: 'village_id' });
        if (error) return { ok: false, error: error.message };
      }
      setState(prev => {
        const exists = prev.villageSettings.some(s => s.village_id === cleanSettings.village_id);
        return {
          ...prev,
          villageSettings: exists
            ? prev.villageSettings.map(s => (s.village_id === cleanSettings.village_id ? cleanSettings : s))
            : [...prev.villageSettings, cleanSettings]
        };
      });
      showToast(cleanSettings.is_published ? 'Website settings saved & live' : 'Website draft saved');
      return { ok: true };
    },
    [canManageVillage, showToast]
  );

  const uploadVillageLogo = useCallback(
    async (villageId: string, file: File): Promise<{ url?: string; error?: string }> => {
      if (!canManageVillage(villageId)) {
        return { error: 'Unauthorized to upload emblem for this village.' };
      }
      if (!file.type.startsWith('image/')) {
        return { error: 'Please select an image file.' };
      }
      if (supabase) {
        const ext = file.name.split('.').pop() || 'png';
        const filePath = `${villageId}/logo-${Date.now()}.${ext}`;
        const { error } = await supabase.storage.from('village-logos').upload(filePath, file, { upsert: true });
        if (error) return { error: error.message };
        const { data } = supabase.storage.from('village-logos').getPublicUrl(filePath);
        return { url: data.publicUrl };
      }
      return new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = () => resolve({ url: typeof reader.result === 'string' ? reader.result : '' });
        reader.onerror = () => resolve({ error: 'Failed to read image file.' });
        reader.readAsDataURL(file);
      });
    },
    [canManageVillage]
  );

  // Shops & Dynamic Categories (DFD 4.6 + Custom Categories by Platform Owner)
  const addShopCategory = useCallback(
    async (payload: { name: string; detail_label: string }): Promise<ActionResult> => {
      if (!user || user.role !== 'platform_admin') {
        return { ok: false, error: 'Only Platform Owners can add shop categories.' };
      }
      const cleanName = payload.name.trim();
      const slug = slugify(cleanName).replace(/-/g, '_');
      if (!cleanName || !slug) {
        return { ok: false, error: 'Category name is required.' };
      }
      if (state.shopCategories.some(c => c.slug === slug || c.name.toLowerCase() === cleanName.toLowerCase())) {
        return { ok: false, error: `Category "${cleanName}" already exists.` };
      }
      const row: ShopCategoryRecord = {
        id: 'sc-' + Date.now(),
        slug,
        name: cleanName,
        detail_label: payload.detail_label.trim() || 'Hours & Specialties',
        created_at: new Date().toISOString()
      };
      if (supabase) {
        const { error } = await supabase.from('shop_categories').insert({
          slug: row.slug,
          name: row.name,
          detail_label: row.detail_label
        });
        if (error) return { ok: false, error: error.message };
        await hydrateFromSupabase(user.id);
      } else {
        setState(prev => ({ ...prev, shopCategories: [...prev.shopCategories, row] }));
      }
      showToast(`Added shop category "${row.name}"`);
      return { ok: true };
    },
    [user, state.shopCategories, hydrateFromSupabase, showToast]
  );

  const saveShop = useCallback(
    async (item: Omit<Shop, 'id'> & { id?: string }): Promise<ActionResult> => {
      if (!canManageVillage(item.village_id)) return { ok: false, error: 'Permission denied for this village.' };
      const row: Shop = { ...item, id: item.id || 'sh-' + Date.now() };
      if (supabase) {
        const { data, error } = item.id
          ? await supabase.from('shops').update(item).eq('id', item.id).select().single()
          : await supabase.from('shops').insert(item).select().single();
        if (error) return { ok: false, error: error.message };
        const shopId = (data as Shop)?.id || row.id;
        if (item.category === 'hotel') await supabase.from('hotel').upsert({ shop_id: shopId });
        if (item.category === 'chicken_stall') await supabase.from('chicken_stall').upsert({ shop_id: shopId });
        if (item.category === 'grocery_store') await supabase.from('grocery_store').upsert({ shop_id: shopId });
        if (item.category === 'medical_shop') await supabase.from('medical_shop').upsert({ shop_id: shopId });
        await hydrateFromSupabase(user?.id || null);
      } else {
        setState(prev => ({
          ...prev,
          shops: item.id ? prev.shops.map(x => (x.id === item.id ? row : x)) : [row, ...prev.shops]
        }));
      }
      showToast('Shop saved');
      return { ok: true };
    },
    [canManageVillage, hydrateFromSupabase, user, showToast]
  );

  const deleteShop = useCallback(
    async (id: string): Promise<ActionResult> => {
      const target = state.shops.find(s => s.id === id);
      if (target && !canManageVillage(target.village_id)) return { ok: false, error: 'Permission denied.' };
      if (supabase) {
        const { error } = await supabase.from('shops').delete().eq('id', id);
        if (error) return { ok: false, error: error.message };
      }
      setState(prev => ({ ...prev, shops: prev.shops.filter(s => s.id !== id) }));
      showToast('Shop deleted');
      return { ok: true };
    },
    [state.shops, canManageVillage, showToast]
  );

  // Core Modules CRUD
  const saveBusRoute = useCallback(
    async (item: Omit<BusRoute, 'id'> & { id?: string }): Promise<ActionResult> => {
      if (!canManageVillage(item.village_id)) return { ok: false, error: 'Permission denied for this village.' };
      const row: BusRoute = { ...item, id: item.id || 'br-' + Date.now() };
      if (supabase) {
        const { error } = item.id
          ? await supabase.from('bus_routes').update(item).eq('id', item.id)
          : await supabase.from('bus_routes').insert(item);
        if (error) return { ok: false, error: error.message };
        await hydrateFromSupabase(user?.id || null);
      } else {
        setState(prev => ({
          ...prev,
          busRoutes: item.id ? prev.busRoutes.map(x => (x.id === item.id ? row : x)) : [row, ...prev.busRoutes]
        }));
      }
      showToast('Bus route saved');
      return { ok: true };
    },
    [canManageVillage, hydrateFromSupabase, user, showToast]
  );

  const deleteBusRoute = useCallback(
    async (id: string): Promise<ActionResult> => {
      const target = state.busRoutes.find(b => b.id === id);
      if (target && !canManageVillage(target.village_id)) return { ok: false, error: 'Permission denied.' };
      if (supabase) {
        const { error } = await supabase.from('bus_routes').delete().eq('id', id);
        if (error) return { ok: false, error: error.message };
      }
      setState(prev => ({ ...prev, busRoutes: prev.busRoutes.filter(b => b.id !== id) }));
      showToast('Bus route deleted');
      return { ok: true };
    },
    [state.busRoutes, canManageVillage, showToast]
  );

  const saveWorker = useCallback(
    async (item: Omit<Worker, 'id'> & { id?: string }): Promise<ActionResult> => {
      if (!canManageVillage(item.village_id)) return { ok: false, error: 'Permission denied for this village.' };
      const row: Worker = { ...item, id: item.id || 'w-' + Date.now() };
      if (supabase) {
        const { error } = item.id
          ? await supabase.from('workers').update(item).eq('id', item.id)
          : await supabase.from('workers').insert(item);
        if (error) return { ok: false, error: error.message };
        await hydrateFromSupabase(user?.id || null);
      } else {
        setState(prev => ({
          ...prev,
          workers: item.id ? prev.workers.map(x => (x.id === item.id ? row : x)) : [row, ...prev.workers]
        }));
      }
      showToast('Worker listing saved');
      return { ok: true };
    },
    [canManageVillage, hydrateFromSupabase, user, showToast]
  );

  const deleteWorker = useCallback(
    async (id: string): Promise<ActionResult> => {
      const target = state.workers.find(w => w.id === id);
      if (target && !canManageVillage(target.village_id)) return { ok: false, error: 'Permission denied.' };
      if (supabase) {
        const { error } = await supabase.from('workers').delete().eq('id', id);
        if (error) return { ok: false, error: error.message };
      }
      setState(prev => ({ ...prev, workers: prev.workers.filter(w => w.id !== id) }));
      showToast('Worker listing deleted');
      return { ok: true };
    },
    [state.workers, canManageVillage, showToast]
  );

  const saveAnnouncement = useCallback(
    async (item: Omit<Announcement, 'id' | 'published_at'> & { id?: string; published_at?: string }): Promise<ActionResult> => {
      if (!canManageVillage(item.village_id)) return { ok: false, error: 'Permission denied for this village.' };
      const row: Announcement = {
        ...item,
        image_url: sanitizeUrl(item.image_url),
        id: item.id || 'a-' + Date.now(),
        published_at: item.published_at || new Date().toISOString()
      };
      if (supabase) {
        const payload = { ...item, image_url: row.image_url, published_at: row.published_at };
        const { error } = item.id
          ? await supabase.from('announcements').update(payload).eq('id', item.id)
          : await supabase.from('announcements').insert(payload);
        if (error) return { ok: false, error: error.message };
        await hydrateFromSupabase(user?.id || null);
      } else {
        setState(prev => ({
          ...prev,
          announcements: item.id
            ? prev.announcements.map(x => (x.id === item.id ? row : x))
            : [row, ...prev.announcements]
        }));
      }
      showToast('Announcement saved');
      return { ok: true };
    },
    [canManageVillage, hydrateFromSupabase, user, showToast]
  );

  const deleteAnnouncement = useCallback(
    async (id: string): Promise<ActionResult> => {
      const target = state.announcements.find(a => a.id === id);
      if (target && !canManageVillage(target.village_id)) return { ok: false, error: 'Permission denied.' };
      if (supabase) {
        const { error } = await supabase.from('announcements').delete().eq('id', id);
        if (error) return { ok: false, error: error.message };
      }
      setState(prev => ({ ...prev, announcements: prev.announcements.filter(a => a.id !== id) }));
      showToast('Announcement deleted');
      return { ok: true };
    },
    [state.announcements, canManageVillage, showToast]
  );

  const saveJobVacancy = useCallback(
    async (item: Omit<JobVacancy, 'id'> & { id?: string }): Promise<ActionResult> => {
      if (!canManageVillage(item.village_id)) return { ok: false, error: 'Permission denied for this village.' };
      const row: JobVacancy = { ...item, id: item.id || 'j-' + Date.now() };
      if (supabase) {
        const { error } = item.id
          ? await supabase.from('job_vacancies').update(item).eq('id', item.id)
          : await supabase.from('job_vacancies').insert(item);
        if (error) return { ok: false, error: error.message };
        await hydrateFromSupabase(user?.id || null);
      } else {
        setState(prev => ({
          ...prev,
          jobVacancies: item.id
            ? prev.jobVacancies.map(x => (x.id === item.id ? row : x))
            : [row, ...prev.jobVacancies]
        }));
      }
      showToast('Job vacancy saved');
      return { ok: true };
    },
    [canManageVillage, hydrateFromSupabase, user, showToast]
  );

  const deleteJobVacancy = useCallback(
    async (id: string): Promise<ActionResult> => {
      const target = state.jobVacancies.find(j => j.id === id);
      if (target && !canManageVillage(target.village_id)) return { ok: false, error: 'Permission denied.' };
      if (supabase) {
        const { error } = await supabase.from('job_vacancies').delete().eq('id', id);
        if (error) return { ok: false, error: error.message };
      }
      setState(prev => ({ ...prev, jobVacancies: prev.jobVacancies.filter(j => j.id !== id) }));
      showToast('Job vacancy deleted');
      return { ok: true };
    },
    [state.jobVacancies, canManageVillage, showToast]
  );

  const saveBloodDonor = useCallback(
    async (item: Omit<BloodDonor, 'id'> & { id?: string }): Promise<ActionResult> => {
      if (!user) return { ok: false, error: 'Please sign in first.' };
      const isAdmin = canManageVillage(item.village_id);
      const status: ApprovalStatus = isAdmin ? item.status : 'approved';
      const row: BloodDonor = {
        ...item,
        user_id: item.user_id ?? user.id,
        status,
        id: item.id || 'd-' + Date.now()
      };
      if (supabase) {
        const payload = { ...item, user_id: row.user_id, status };
        const { error } = item.id
          ? await supabase.from('blood_donors').update(payload).eq('id', item.id)
          : await supabase.from('blood_donors').insert(payload);
        if (error) return { ok: false, error: error.message };
        await hydrateFromSupabase(user.id);
      } else {
        setState(prev => ({
          ...prev,
          bloodDonors: item.id
            ? prev.bloodDonors.map(x => (x.id === item.id ? row : x))
            : [row, ...prev.bloodDonors]
        }));
      }
      showToast('Donor profile saved');
      return { ok: true };
    },
    [user, canManageVillage, hydrateFromSupabase, showToast]
  );

  const deleteBloodDonor = useCallback(
    async (id: string): Promise<ActionResult> => {
      const target = state.bloodDonors.find(d => d.id === id);
      if (target && !canManageVillage(target.village_id)) return { ok: false, error: 'Permission denied.' };
      if (supabase) {
        const { error } = await supabase.from('blood_donors').delete().eq('id', id);
        if (error) return { ok: false, error: error.message };
      }
      setState(prev => ({ ...prev, bloodDonors: prev.bloodDonors.filter(d => d.id !== id) }));
      showToast('Donor entry removed');
      return { ok: true };
    },
    [state.bloodDonors, canManageVillage, showToast]
  );

  const toggleMyDonorConsent = useCallback(
    async (donorId: string, field: 'availability' | 'consent_settings', value: boolean): Promise<ActionResult> => {
      const target = state.bloodDonors.find(d => d.id === donorId);
      if (!target || !user) return { ok: false, error: 'Donor record not found.' };
      if (target.user_id !== user.id && !canManageVillage(target.village_id)) {
        return { ok: false, error: 'Permission denied.' };
      }
      if (supabase) {
        const { error } = await supabase.from('blood_donors').update({ [field]: value }).eq('id', donorId);
        if (error) return { ok: false, error: error.message };
      }
      setState(prev => ({
        ...prev,
        bloodDonors: prev.bloodDonors.map(d => (d.id === donorId ? { ...d, [field]: value } : d))
      }));
      showToast('Donor consent preference updated');
      return { ok: true };
    },
    [state.bloodDonors, user, canManageVillage, showToast]
  );

  // Dynamic Workflows + Automated Alerts
  const submitIssue = useCallback(
    async (payload: { village_id: string; title: string; category: string; description: string }): Promise<ActionResult> => {
      if (!user) return { ok: false, error: 'Please sign in to submit an issue.' };
      const now = new Date().toISOString();
      const row: CommunityIssue = {
        id: 'i-' + Date.now(),
        village_id: payload.village_id,
        resident_id: user.id,
        resident_name: user.full_name,
        title: payload.title.trim(),
        category: payload.category,
        description: payload.description.trim(),
        status: 'Submitted',
        created_at: now,
        updated_at: now
      };
      if (supabase) {
        const { error } = await supabase.from('community_issues').insert({
          village_id: row.village_id,
          resident_id: row.resident_id,
          resident_name: row.resident_name,
          title: row.title,
          category: row.category,
          description: row.description,
          status: 'Submitted'
        });
        if (error) return { ok: false, error: error.message };
        await hydrateFromSupabase(user.id);
      } else {
        setState(prev => ({ ...prev, issues: [row, ...prev.issues] }));
      }
      const villageAdmin = profiles.find(
        p => p.role === 'village_admin' && p.village_id === row.village_id && !p.is_suspended
      );
      if (villageAdmin) {
        await pushNotification(
          villageAdmin.id,
          row.village_id,
          'issue',
          `New community issue "${row.title}" reported by ${user.full_name}.`
        );
      }
      showToast('Community issue submitted');
      return { ok: true };
    },
    [user, profiles, hydrateFromSupabase, pushNotification, showToast]
  );

  const updateIssueStatus = useCallback(
    async (id: string, status: IssueStatus): Promise<ActionResult> => {
      const target = state.issues.find(i => i.id === id);
      if (!target || !canManageVillage(target.village_id)) {
        return { ok: false, error: 'Only active administrators of this village can update issue statuses.' };
      }
      const updated_at = new Date().toISOString();
      if (supabase) {
        const { error } = await supabase.from('community_issues').update({ status, updated_at }).eq('id', id);
        if (error) return { ok: false, error: error.message };
      }
      setState(prev => ({
        ...prev,
        issues: prev.issues.map(i => (i.id === id ? { ...i, status, updated_at } : i))
      }));
      await pushNotification(
        target.resident_id,
        target.village_id,
        'issue',
        `Issue "${target.title}" status updated to ${status}.`
      );
      showToast(`Issue updated to ${status}`);
      return { ok: true };
    },
    [state.issues, canManageVillage, pushNotification, showToast]
  );

  const submitBloodRequest = useCallback(
    async (payload: {
      village_id: string;
      blood_group: string;
      urgency: BloodRequest['urgency'];
      notes: string;
    }): Promise<ActionResult> => {
      if (!user) return { ok: false, error: 'Please sign in to submit a blood request.' };
      const row: BloodRequest = {
        id: 'req-' + Date.now(),
        village_id: payload.village_id,
        requester_id: user.id,
        requester_name: user.full_name,
        blood_group: payload.blood_group,
        urgency: payload.urgency,
        notes: payload.notes.trim(),
        status: 'Open',
        is_emergency: false,
        emergency_status: 'None',
        shared_donor_ids: [],
        donor_responses: [],
        created_at: new Date().toISOString()
      };
      if (supabase) {
        const { error } = await supabase.from('blood_requests').insert({
          village_id: row.village_id,
          requester_id: row.requester_id,
          requester_name: row.requester_name,
          blood_group: row.blood_group,
          urgency: row.urgency,
          notes: row.notes,
          status: 'Open',
          is_emergency: false,
          emergency_status: 'None'
        });
        if (error) return { ok: false, error: error.message };
        await hydrateFromSupabase(user.id);
      } else {
        setState(prev => ({ ...prev, bloodRequests: [row, ...prev.bloodRequests] }));
      }
      // DFD 7.3: Notify matching opted-in donors in that village
      const matchingDonors = state.bloodDonors.filter(
        d =>
          d.village_id === row.village_id &&
          d.blood_group === row.blood_group &&
          d.consent_settings &&
          d.availability &&
          d.user_id
      );
      for (const donor of matchingDonors) {
        if (donor.user_id) {
          await pushNotification(
            donor.user_id,
            row.village_id,
            'blood',
            `${row.urgency} blood request (${row.blood_group}) in your village. Open Blood Requests to respond.`
          );
        }
      }
      showToast('Blood request submitted');
      return { ok: true };
    },
    [user, state.bloodDonors, hydrateFromSupabase, pushNotification, showToast]
  );

  const updateBloodRequestStatus = useCallback(
    async (id: string, status: BloodRequestStatus): Promise<ActionResult> => {
      const target = state.bloodRequests.find(r => r.id === id);
      if (!target || !canManageVillage(target.village_id)) {
        return { ok: false, error: 'Permission denied.' };
      }
      if (supabase) {
        const { error } = await supabase.from('blood_requests').update({ status }).eq('id', id);
        if (error) return { ok: false, error: error.message };
      }
      setState(prev => ({
        ...prev,
        bloodRequests: prev.bloodRequests.map(r => (r.id === id ? { ...r, status } : r))
      }));
      await pushNotification(
        target.requester_id,
        target.village_id,
        'blood',
        `Blood request (${target.blood_group}) marked as ${status}.`
      );
      showToast(`Blood request updated to ${status}`);
      return { ok: true };
    },
    [state.bloodRequests, canManageVillage, pushNotification, showToast]
  );

  // DFD 8.1: Village Admin raises cross-village emergency request to Platform Owner
  const raiseEmergencyBloodRequest = useCallback(
    async (requestId: string): Promise<ActionResult> => {
      const target = state.bloodRequests.find(r => r.id === requestId);
      if (!target || !canManageVillage(target.village_id)) {
        return { ok: false, error: 'Only active village administrators can raise emergency blood support.' };
      }
      if (supabase) {
        const { error } = await supabase
          .from('blood_requests')
          .update({ is_emergency: true, emergency_status: 'Pending Review' })
          .eq('id', requestId);
        if (error) return { ok: false, error: error.message };
      }
      setState(prev => ({
        ...prev,
        bloodRequests: prev.bloodRequests.map(r =>
          r.id === requestId ? { ...r, is_emergency: true, emergency_status: 'Pending Review' } : r
        )
      }));
      const platformOwner = profiles.find(p => p.role === 'platform_admin');
      const village = state.villages.find(v => v.id === target.village_id);
      if (platformOwner) {
        await pushNotification(
          platformOwner.id,
          target.village_id,
          'blood',
          `Emergency blood support (${target.blood_group}) requested by ${village?.name || 'Village Admin'}.`
        );
      }
      showToast('Emergency blood support escalated to Platform Owner');
      return { ok: true };
    },
    [state.bloodRequests, state.villages, profiles, canManageVillage, pushNotification, showToast]
  );

  // DFD 8.2–8.4: Platform Owner approves/rejects emergency request & shares matching donors across villages
  const reviewEmergencyBloodRequest = useCallback(
    async (
      requestId: string,
      decision: 'Approved' | 'Rejected',
      sharedDonorIds: string[] = []
    ): Promise<ActionResult> => {
      if (!user || user.role !== 'platform_admin') {
        return { ok: false, error: 'Only Platform Owners can review emergency blood requests.' };
      }
      const target = state.bloodRequests.find(r => r.id === requestId);
      if (!target) return { ok: false, error: 'Request not found.' };

      const nextStatus: BloodRequestStatus =
        decision === 'Approved' && sharedDonorIds.length > 0 ? 'Matched' : target.status;

      if (supabase) {
        const { error } = await supabase
          .from('blood_requests')
          .update({
            emergency_status: decision,
            shared_donor_ids: sharedDonorIds,
            status: nextStatus
          })
          .eq('id', requestId);
        if (error) return { ok: false, error: error.message };
      }
      setState(prev => ({
        ...prev,
        bloodRequests: prev.bloodRequests.map(r =>
          r.id === requestId
            ? {
                ...r,
                emergency_status: decision,
                shared_donor_ids: sharedDonorIds,
                status: nextStatus
              }
            : r
        )
      }));

      const villageAdmin = profiles.find(
        p => p.role === 'village_admin' && p.village_id === target.village_id
      );
      if (villageAdmin) {
        await pushNotification(
          villageAdmin.id,
          target.village_id,
          'blood',
          decision === 'Approved'
            ? `Emergency ${target.blood_group} support approved (${sharedDonorIds.length} cross-village donor(s) shared).`
            : `Emergency ${target.blood_group} request was declined by Platform Owner.`
        );
      }
      await pushNotification(
        target.requester_id,
        target.village_id,
        'blood',
        decision === 'Approved'
          ? `Your emergency ${target.blood_group} request received cross-village donor support.`
          : `Emergency escalation for ${target.blood_group} was reviewed and closed.`
      );
      showToast(
        decision === 'Approved'
          ? `Emergency request approved (${sharedDonorIds.length} donor(s) shared)`
          : 'Emergency request declined'
      );
      return { ok: true };
    },
    [user, state.bloodRequests, profiles, pushNotification, showToast]
  );

  // DFD 5.6 / Level 0: Matching donor accepts or declines blood request
  const respondToBloodRequest = useCallback(
    async (requestId: string, decision: 'Accepted' | 'Declined'): Promise<ActionResult> => {
      if (!user) return { ok: false, error: 'Please sign in to respond.' };
      const target = state.bloodRequests.find(r => r.id === requestId);
      if (!target) return { ok: false, error: 'Request not found.' };

      const myDonor = state.bloodDonors.find(d => d.user_id === user.id);
      const responseItem = {
        donor_id: myDonor?.id || user.id,
        donor_name: myDonor?.name || user.full_name,
        blood_group: myDonor?.blood_group || target.blood_group,
        decision,
        responded_at: new Date().toISOString()
      };

      const existing = target.donor_responses || [];
      const updatedResponses = [
        ...existing.filter(r => r.donor_id !== responseItem.donor_id),
        responseItem
      ];
      const nextStatus: BloodRequestStatus = decision === 'Accepted' ? 'Matched' : target.status;

      if (supabase) {
        const { error } = await supabase
          .from('blood_requests')
          .update({ donor_responses: updatedResponses, status: nextStatus })
          .eq('id', requestId);
        if (error) return { ok: false, error: error.message };
      }

      setState(prev => ({
        ...prev,
        bloodRequests: prev.bloodRequests.map(r =>
          r.id === requestId ? { ...r, donor_responses: updatedResponses, status: nextStatus } : r
        )
      }));

      await pushNotification(
        target.requester_id,
        target.village_id,
        'blood',
        `Donor ${responseItem.donor_name} (${responseItem.blood_group}) ${decision.toLowerCase()} your blood request.`
      );
      showToast(`Response recorded: ${decision}`);
      return { ok: true };
    },
    [user, state.bloodRequests, state.bloodDonors, pushNotification, showToast]
  );

  const applyForJob = useCallback(
    async (payload: { vacancy_id: string; village_id: string; resume_url: string; cover_note: string }): Promise<ActionResult> => {
      if (!user) return { ok: false, error: 'Please sign in to apply.' };
      const cleanResume = payload.resume_url ? sanitizeUrl(payload.resume_url) : '';
      if (payload.resume_url && !cleanResume) {
        return { ok: false, error: 'Please enter a valid http/https resume URL.' };
      }
      const row: JobApplication = {
        id: 'ja-' + Date.now(),
        vacancy_id: payload.vacancy_id,
        village_id: payload.village_id,
        applicant_id: user.id,
        applicant_name: user.full_name,
        resume_url: cleanResume,
        cover_note: payload.cover_note.trim(),
        status: 'Applied',
        applied_at: new Date().toISOString()
      };
      if (supabase) {
        const { error } = await supabase.from('job_applications').insert({
          vacancy_id: row.vacancy_id,
          village_id: row.village_id,
          applicant_id: row.applicant_id,
          applicant_name: row.applicant_name,
          resume_url: row.resume_url,
          cover_note: row.cover_note,
          status: 'Applied'
        });
        if (error) return { ok: false, error: error.message };
        await hydrateFromSupabase(user.id);
      } else {
        setState(prev => ({ ...prev, jobApplications: [row, ...prev.jobApplications] }));
      }
      showToast('Job application submitted');
      return { ok: true };
    },
    [user, hydrateFromSupabase, showToast]
  );

  const updateApplicationStatus = useCallback(
    async (id: string, status: ApplicationStatus): Promise<ActionResult> => {
      const target = state.jobApplications.find(a => a.id === id);
      if (!target || !canManageVillage(target.village_id)) {
        return { ok: false, error: 'Permission denied.' };
      }
      if (supabase) {
        const { error } = await supabase.from('job_applications').update({ status }).eq('id', id);
        if (error) return { ok: false, error: error.message };
      }
      setState(prev => ({
        ...prev,
        jobApplications: prev.jobApplications.map(a => (a.id === id ? { ...a, status } : a))
      }));
      const job = state.jobVacancies.find(j => j.id === target.vacancy_id);
      await pushNotification(
        target.applicant_id,
        target.village_id,
        'job',
        `Your application for ${job?.title || 'job vacancy'} is now ${status}.`
      );
      showToast(`Application marked ${status}`);
      return { ok: true };
    },
    [state.jobApplications, state.jobVacancies, canManageVillage, pushNotification, showToast]
  );

  const bookService = useCallback(
    async (payload: {
      village_id: string;
      provider_id: string;
      service: string;
      requested_time: string;
      notes: string;
    }): Promise<ActionResult> => {
      if (!user) return { ok: false, error: 'Please sign in to book a service.' };
      const provider = state.workers.find(w => w.id === payload.provider_id);
      if (!provider) return { ok: false, error: 'Selected service provider not found.' };

      const row: ServiceBooking = {
        id: 'sb-' + Date.now(),
        village_id: payload.village_id,
        resident_id: user.id,
        resident_name: user.full_name,
        provider_id: provider.id,
        provider_name: provider.name,
        service: payload.service || provider.service,
        requested_time: payload.requested_time.trim(),
        notes: payload.notes.trim(),
        status: 'Requested'
      };
      if (supabase) {
        const { error } = await supabase.from('service_bookings').insert({
          village_id: row.village_id,
          resident_id: row.resident_id,
          resident_name: row.resident_name,
          provider_id: row.provider_id,
          provider_name: row.provider_name,
          service: row.service,
          requested_time: row.requested_time,
          notes: row.notes,
          status: 'Requested'
        });
        if (error) return { ok: false, error: error.message };
        await hydrateFromSupabase(user.id);
      } else {
        setState(prev => ({ ...prev, serviceBookings: [row, ...prev.serviceBookings] }));
      }
      if (provider.user_id) {
        await pushNotification(
          provider.user_id,
          row.village_id,
          'booking',
          `New booking request from ${user.full_name} for ${row.service} (${row.requested_time}).`
        );
      }
      showToast('Service booking requested');
      return { ok: true };
    },
    [user, state.workers, hydrateFromSupabase, pushNotification, showToast]
  );

  const updateBookingStatus = useCallback(
    async (id: string, status: BookingStatus): Promise<ActionResult> => {
      const target = state.serviceBookings.find(b => b.id === id);
      if (!target || !user) return { ok: false, error: 'Booking not found.' };
      const canProvider = user.role === 'service_provider';
      if (!canProvider && !canManageVillage(target.village_id) && target.resident_id !== user.id) {
        return { ok: false, error: 'Permission denied.' };
      }
      if (supabase) {
        const { error } = await supabase.from('service_bookings').update({ status }).eq('id', id);
        if (error) return { ok: false, error: error.message };
      }
      setState(prev => ({
        ...prev,
        serviceBookings: prev.serviceBookings.map(b => (b.id === id ? { ...b, status } : b))
      }));
      await pushNotification(
        target.resident_id,
        target.village_id,
        'booking',
        `${target.provider_name} updated your ${target.service} booking to ${status}.`
      );
      showToast(`Booking marked ${status}`);
      return { ok: true };
    },
    [state.serviceBookings, user, canManageVillage, pushNotification, showToast]
  );

  const markNotificationRead = useCallback(async (id: string) => {
    if (supabase) {
      await supabase.from('notifications').update({ read_status: true }).eq('id', id);
    }
    setState(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => (n.id === id ? { ...n, read_status: true } : n))
    }));
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    if (!user) return;
    if (supabase) {
      await supabase.from('notifications').update({ read_status: true }).eq('recipient_id', user.id);
    }
    setState(prev => ({
      ...prev,
      notifications: prev.notifications.map(n =>
        n.recipient_id === user.id ? { ...n, read_status: true } : n
      )
    }));
  }, [user]);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORE_KEY);
    setState(getDefaultState());
    showToast('Platform data reset');
  }, [showToast]);

  const userNotifications = useMemo(() => {
    if (!user) return [];
    if (user.role === 'platform_admin') return state.notifications;
    return state.notifications.filter(n => n.recipient_id === user.id);
  }, [state.notifications, user]);

  const unreadNotificationsCount = useMemo(
    () => userNotifications.filter(n => !n.read_status).length,
    [userNotifications]
  );

  const value: StoreContextValue = {
    user,
    loading,
    isSupabaseMode: isSupabaseConfigured,
    language,
    toggleLanguage,
    t,
    toast,
    showToast,
    signIn,
    signUp,
    signOut,
    profiles,
    villages: state.villages,
    villageRequests: state.villageRequests,
    villageSettings: state.villageSettings,
    shopCategories: state.shopCategories,
    shops: state.shops,
    busRoutes: state.busRoutes,
    workers: state.workers,
    announcements: state.announcements,
    jobVacancies: state.jobVacancies,
    bloodDonors: state.bloodDonors,
    issues: state.issues,
    bloodRequests: state.bloodRequests,
    jobApplications: state.jobApplications,
    serviceBookings: state.serviceBookings,
    notifications: userNotifications,
    unreadNotificationsCount,
    createVillage,
    submitVillageRequest,
    reviewVillageRequest,
    appointVillageAdmin,
    toggleAdminSuspension,
    updateVillageSettings,
    uploadVillageLogo,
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
    submitIssue,
    updateIssueStatus,
    submitBloodRequest,
    updateBloodRequestStatus,
    raiseEmergencyBloodRequest,
    reviewEmergencyBloodRequest,
    respondToBloodRequest,
    applyForJob,
    updateApplicationStatus,
    bookService,
    updateBookingStatus,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#18201A] text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-lg border border-[#2F3C32] whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
