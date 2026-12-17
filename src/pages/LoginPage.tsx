import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AUTH_FEATURE_IMAGE } from '../data/villageVisuals';
import type { UserRole } from '../types';

export const LoginPage: React.FC = () => {
  const { user, signIn, signUp, villages, t } = useStore();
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
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#F9FAF8]">
      <aside className="bg-[#14532D] text-white p-8 sm:p-12 flex flex-col justify-between gap-8">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 font-semibold tracking-tight whitespace-nowrap w-fit">
            <span className="w-8 h-8 rounded-lg bg-white text-[#14532D] flex items-center justify-center text-xs font-bold">
              SV
            </span>
            <span className="font-display text-lg">{t('brand')}</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Showcase</span>
          </Link>
        </div>

        <div className="max-w-md space-y-6">
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#FDE68A]">
              Citizen &amp; Panchayat Access
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
              A connected civic square for your village.
            </h1>
            <p className="text-white/80 text-sm sm:text-base leading-relaxed">
              Sign in to report local issues, apply for jobs, book verified tradespeople, or manage
              your village&apos;s public website and community notices.
            </p>
          </div>

          <div className="rounded-xl overflow-hidden border border-white/15 bg-[#0F3F22]">
            <img
              src={AUTH_FEATURE_IMAGE}
              alt="Riverside village community library pavilion"
              referrerPolicy="no-referrer"
              className="w-full h-44 object-cover"
            />
          </div>
        </div>

        <div className="text-xs text-white/70">
          Serving local panchayats, residents, and verified community service providers.
        </div>
      </aside>

      <main className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white border border-[#E2E4DC] rounded-xl p-6 sm:p-8">
          <div className="flex items-center gap-1 p-1 bg-[#F2F4EE] rounded-lg mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'signin' ? 'bg-white text-[#18201A]' : 'text-[#556157] hover:text-[#18201A]'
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
                mode === 'signup' ? 'bg-white text-[#18201A]' : 'text-[#556157] hover:text-[#18201A]'
              }`}
            >
              {t('signUp')}
            </button>
          </div>

          <h2 className="text-2xl font-bold text-[#18201A]">
            {mode === 'signin' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="text-sm text-[#556157] mt-1 mb-6">
            {mode === 'signin'
              ? 'Sign in with your registered email and password.'
              : 'Register to access village requests, job applications, and bookings.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#334036] mb-1.5" htmlFor="signup-name">
                    Full Name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="e.g. Ananya Krishnan"
                    className="w-full h-10 px-3 rounded-lg border border-[#D4D8CE] text-sm text-[#18201A] focus:outline-none focus:border-[#14532D]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#334036] mb-1.5" htmlFor="signup-role">
                      Account Type
                    </label>
                    <select
                      id="signup-role"
                      value={role}
                      onChange={e => setRole(e.target.value as UserRole)}
                      className="w-full h-10 px-2.5 rounded-lg border border-[#D4D8CE] text-sm bg-white text-[#18201A] focus:outline-none focus:border-[#14532D]"
                    >
                      <option value="resident">Resident</option>
                      <option value="service_provider">Service Provider</option>
                      <option value="village_admin">Village Admin</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#334036] mb-1.5" htmlFor="signup-village">
                      Village
                    </label>
                    <select
                      id="signup-village"
                      value={villageId}
                      onChange={e => setVillageId(e.target.value)}
                      className="w-full h-10 px-2.5 rounded-lg border border-[#D4D8CE] text-sm bg-white text-[#18201A] focus:outline-none focus:border-[#14532D]"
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
              <label className="block text-xs font-semibold text-[#334036] mb-1.5" htmlFor="auth-email">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="name@example.in"
                className="w-full h-10 px-3 rounded-lg border border-[#D4D8CE] text-sm text-[#18201A] focus:outline-none focus:border-[#14532D]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#334036] mb-1.5" htmlFor="auth-password">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full h-10 px-3 rounded-lg border border-[#D4D8CE] text-sm text-[#18201A] focus:outline-none focus:border-[#14532D]"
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
              className="w-full h-10 rounded-lg bg-[#14532D] text-white text-sm font-semibold hover:bg-[#0F3F22] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Please wait…' : mode === 'signin' ? t('signIn') : t('signUp')}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};
