import React, { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { DEMO_PROFILES } from '@/data/demoData';
import type { Profile, UserRole } from '@/types/parking';

interface AuthContextValue {
  profile: Profile | null;
  loading: boolean;
  isDemoMode: boolean;
  signInWithEmail: (email: string, password: string) => Promise<{ error: string | null }>;
  signUpDriver: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signInDemoRole: (role: UserRole) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const isDemoMode = !isSupabaseConfigured;

  useEffect(() => {
    if (isDemoMode) {
      const savedRole = localStorage.getItem('aamchi_demo_role') as UserRole | null;
      if (savedRole && DEMO_PROFILES[savedRole]) {
        setProfile(DEMO_PROFILES[savedRole]);
      }
      setLoading(false);
      return;
    }

    let mounted = true;
    const loadSession = async () => {
      const { data } = await supabase!.auth.getSession();
      if (data.session?.user && mounted) {
        const { data: prof } = await supabase!
          .from('profiles')
          .select('*')
          .eq('id', data.session.user.id)
          .single();
        if (prof && mounted) setProfile(prof as Profile);
      }
      if (mounted) setLoading(false);
    };

    loadSession();

    const { data: listener } = supabase!.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const { data: prof } = await supabase!
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        setProfile((prof as Profile) ?? null);
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [isDemoMode]);

  const signInWithEmail = async (email: string, password: string) => {
    if (isDemoMode) {
      return { error: 'Supabase is not configured. Use Demo Role Sign-In below.' };
    }
    const { error } = await supabase!.auth.signInWithPassword({ email, password });
    return { error: error ? error.message : null };
  };

  const signUpDriver = async (email: string, password: string, fullName: string) => {
    if (isDemoMode) {
      return { error: 'Supabase is not configured. Use Demo Role Sign-In below.' };
    }
    const { error } = await supabase!.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    return { error: error ? error.message : null };
  };

  const signInDemoRole = (role: UserRole) => {
    localStorage.setItem('aamchi_demo_role', role);
    setProfile(DEMO_PROFILES[role]);
  };

  const signOut = async () => {
    if (isDemoMode) {
      localStorage.removeItem('aamchi_demo_role');
      setProfile(null);
      return;
    }
    await supabase!.auth.signOut();
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        profile,
        loading,
        isDemoMode,
        signInWithEmail,
        signUpDriver,
        signInDemoRole,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
