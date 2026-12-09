import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { DEMO_ACCOUNTS } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import type { UserRole } from '../types';

export const LoginPage: React.FC = () => {
  const { user, signIn, signUp, villages, isSupabaseMode, t } = useStore();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('resident');
  const [villageId, setVillageId] = useState(villages[0]?.id || '');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const res =
      mode === 'signin'
        ? await signIn(email, password)
        : await signUp({
            email,
            password,
            full_name: fullName,
            role,
            village_id: role === 'platform_admin' ? null : villageId || null
          });

    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || 'Authentication failed.');
      return;
    }
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50">
      <aside className="bg-slate-900 text-white p-8 sm:p-12 flex flex-col justify-between">
        <Link to="/" className="flex items-center gap-2.5 font-bold tracking-tight whitespace-nowrap w-fit">
          <span className="w-7 h-7 rounded-md bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">
            SV
          </span>
          <span>{t('brand')}</span>
        </Link>

        <div className="max-w-md space-y-4 my-12">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Connected governance for every village.
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Sign in to manage your village website, approve public listings, track resident issues,
            coordinate blood requests, or manage service provider bookings.
          </p>
        </div>

        <div className="text-xs text-slate-400">
          {isSupabaseMode
            ? 'Connected to External Supabase Auth & PostgreSQL'
            : 'Preview Mode active · Configure VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY for live Supabase'}
        </div>
      </aside>

      <main className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'signin' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('signIn')}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'signup' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('signUp')}
            </button>
          </div>

          <h2 className="text-xl font-bold text-slate-900">
            {mode === 'signin' ? 'Sign in to your account' : 'Create a village account'}
          </h2>
          <p className="text-sm text-slate-500 mt-1 mb-6">
            {mode === 'signin'
              ? 'Enter your email and password or select a test role below.'
              : 'Register as a resident, service provider, or village admin.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="signup-name">
                    Full Name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="e.g. Ananya Krishnan"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="signup-role">
                      Role
                    </label>
                    <select
                      id="signup-role"
                      value={role}
                      onChange={e => setRole(e.target.value as UserRole)}
                      className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-emerald-700"
                    >
                      <option value="resident">Resident</option>
                      <option value="service_provider">Service Provider</option>
                      <option value="village_admin">Village Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="signup-village">
                      Village
                    </label>
                    <select
                      id="signup-village"
                      value={villageId}
                      onChange={e => setVillageId(e.target.value)}
                      className="w-full h-10 px-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-emerald-700"
                    >
                      {villages.map(v => (
                        <option key={v.id} value={v.id}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="auth-email">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@village.gov.in"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5" htmlFor="auth-password">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-emerald-700"
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Please wait…' : mode === 'signin' ? t('signIn') : t('signUp')}
            </button>
          </form>

          {!isSupabaseMode && mode === 'signin' && (
            <div className="mt-6 pt-5 border-t border-slate-200 space-y-2">
              <div className="text-xs font-semibold text-slate-600 mb-2">
                Multi-Village Test Accounts (click to fill)
              </div>
              {DEMO_ACCOUNTS.map(acc => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword(acc.password);
                    setError(null);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:border-emerald-600 hover:bg-emerald-50/60 text-left transition-colors cursor-pointer"
                >
                  <span className="text-xs font-semibold text-emerald-800 truncate">{acc.full_name}</span>
                  <span className="text-[11px] font-mono-num text-slate-500 shrink-0">{acc.role}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
