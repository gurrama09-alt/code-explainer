import React, { createContext, useCallback, useContext, useState } from 'react';
import type { User } from '@supabase/supabase-js';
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

function readLocalProfile(): UserProfile {
  const fullName = localStorage.getItem('cea-profile-name') || 'Student';
  const email = localStorage.getItem('cea-profile-email') || 'student@codeexplainer.ai';
  return {
    uid: 'local-student',
    fullName,
    email,
    photoURL: null,
  };
}

function readLocalSettings(): UserSettings {
  const preferredLanguage =
    (localStorage.getItem('cea-preferred-language') as SupportedLanguage) || 'Python';
  const theme = localStorage.getItem('cea-theme') === 'light' ? 'light' : 'dark';
  return {
    userId: 'local-student',
    theme,
    preferredLanguage,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(readLocalProfile);
  const [settings, setSettings] = useState<UserSettings>(readLocalSettings);

  const refreshUserData = useCallback(async () => {
    setProfile(readLocalProfile());
    setSettings(readLocalSettings());
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: null,
        profile,
        settings,
        loading: false,
        isConfigured: true,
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
