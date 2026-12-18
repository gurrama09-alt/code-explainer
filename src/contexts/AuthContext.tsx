import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { subscribeToAuthChanges } from '../services/authService';
import { getUserProfile } from '../services/databaseService';
import type { SupportedLanguage, UserProfile, UserSettings } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  settings: UserSettings | null;
  loading: boolean;
  isConfigured: boolean;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUserData = useCallback(async (supaUser: User | null) => {
    if (!supaUser || !isSupabaseConfigured) {
      setProfile(null);
      setSettings(null);
      return;
    }

    const savedLang =
      (localStorage.getItem('cea-preferred-language') as SupportedLanguage) || 'Python';
    const savedTheme = localStorage.getItem('cea-theme') === 'light' ? 'light' : 'dark';

    setSettings({
      userId: supaUser.id,
      theme: savedTheme,
      preferredLanguage: savedLang,
    });

    try {
      const dbProfile = await getUserProfile(supaUser.id);
      const fallbackName =
        (supaUser.user_metadata?.full_name as string | undefined) ||
        supaUser.email?.split('@')[0] ||
        'Student';

      setProfile(
        dbProfile || {
          uid: supaUser.id,
          fullName: fallbackName,
          email: supaUser.email || '',
          photoURL: (supaUser.user_metadata?.avatar_url as string | undefined) || null,
        }
      );
    } catch (err) {
      console.error('Error loading Supabase user profile:', err);
      setProfile({
        uid: supaUser.id,
        fullName:
          (supaUser.user_metadata?.full_name as string | undefined) ||
          supaUser.email?.split('@')[0] ||
          'Student',
        email: supaUser.email || '',
        photoURL: (supaUser.user_metadata?.avatar_url as string | undefined) || null,
      });
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    async function init() {
      if (!isSupabaseConfigured || !supabase) {
        if (mounted) setLoading(false);
        return;
      }
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!mounted) return;
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      await loadUserData(currentUser);
      if (mounted) setLoading(false);
    }

    init();

    const unsubscribe = subscribeToAuthChanges(async (_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      await loadUserData(currentUser);
      setLoading(false);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [loadUserData]);

  const refreshUserData = useCallback(async () => {
    await loadUserData(user);
  }, [loadUserData, user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        settings,
        loading,
        isConfigured: isSupabaseConfigured,
        refreshUserData,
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
