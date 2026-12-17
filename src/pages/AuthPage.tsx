import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Shield, Car, UserCheck, Building2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { DemoBanner, LanguageSwitcher, ThemeToggle } from '@/components/ui/Controls';
import { supabase } from '@/lib/supabase';

export function AuthPage() {
  const { signInWithEmail, signUpDriver, signInDemoRole, isDemoMode } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);

    if (mode === 'login') {
      const res = await signInWithEmail(email, password);
      if (res.error) setError(res.error);
      else navigate('/dashboard');
    } else if (mode === 'register') {
      const res = await signUpDriver(email, password, fullName);
      if (res.error) setError(res.error);
      else setMessage('Driver account created. Check your email for confirmation.');
    } else if (mode === 'reset') {
      if (!supabase) {
        setError('Supabase is not configured in Demo Mode.');
      } else {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email);
        if (resetErr) setError(resetErr.message);
        else setMessage('Password recovery email sent.');
      }
    }
    setSubmitting(false);
  };

  const handleDemoLogin = (role: 'driver' | 'attendant' | 'admin') => {
    signInDemoRole(role);
    if (role === 'driver') navigate('/driver');
    else if (role === 'attendant') navigate('/attendant');
    else navigate('/admin');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text-main)]">
      <DemoBanner />
      <header className="h-14 border-b border-[var(--border-subtle)] bg-[var(--surface)] px-4 sm:px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-sm">
          <MapPin className="h-4 w-4 text-[var(--primary)]" />
          <span>AamchiParking</span>
        </Link>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 space-y-5">
            <div>
              <h1 className="text-xl font-bold">
                {mode === 'login'
                  ? 'Sign in to AamchiParking'
                  : mode === 'register'
                  ? 'Create Driver Account'
                  : 'Reset Password'}
              </h1>
              <p className="text-xs text-[var(--text-main)]/70 mt-1">
                Public registration creates Driver accounts only.
              </p>
            </div>

            {error && (
              <div className="rounded-lg border border-red-300 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                {error}
              </div>
            )}
            {message && (
              <div className="rounded-lg border border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-medium mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Aarav Deshmukh"
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
                />
              </div>

              {mode !== 'reset' && (
                <div>
                  <label className="block text-xs font-medium mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-lg bg-[var(--primary)] text-white text-sm font-semibold hover:opacity-95 transition-opacity disabled:opacity-50 cursor-pointer"
              >
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                  ? 'Create Driver Account'
                  : 'Send Recovery Link'}
              </button>
            </form>

            <div className="flex items-center justify-between text-xs pt-1">
              {mode !== 'login' ? (
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="text-[var(--primary)] font-medium hover:underline cursor-pointer"
                >
                  Back to Sign In
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="text-[var(--primary)] font-medium hover:underline cursor-pointer"
                >
                  Register as Driver
                </button>
              )}

              {mode === 'login' && (
                <button
                  type="button"
                  onClick={() => setMode('reset')}
                  className="text-[var(--text-main)]/70 hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              )}
            </div>
          </div>

          {isDemoMode && (
            <div className="rounded-2xl border border-[var(--sand)]/50 bg-[var(--surface)] p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--sand)] uppercase tracking-wider">
                <Shield className="h-4 w-4" />
                <span>Demo Mode Quick Access (Simulated)</span>
              </div>
              <p className="text-xs text-[var(--text-main)]/75">
                Supabase credentials are not configured. Explore any role with simulated Nagpur data:
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoLogin('driver')}
                  className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--soft-sage)] text-xs font-medium cursor-pointer"
                >
                  <Car className="h-4 w-4 text-[var(--primary)]" />
                  <span>Driver</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('attendant')}
                  className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--soft-sage)] text-xs font-medium cursor-pointer"
                >
                  <UserCheck className="h-4 w-4 text-[var(--primary)]" />
                  <span>Attendant</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('admin')}
                  className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--soft-sage)] text-xs font-medium cursor-pointer"
                >
                  <Building2 className="h-4 w-4 text-[var(--primary)]" />
                  <span>NMC Admin</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
