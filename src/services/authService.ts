import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
    );
  }
  return supabase;
}

function formatAuthError(message: string): Error {
  const lower = message.toLowerCase();
  if (lower.includes('email rate limit exceeded') || lower.includes('over_email_send_rate_limit')) {
    return new Error(
      'Supabase email rate limit exceeded (default limit is ~2 emails/hour). To sign up immediately during development, open your Supabase Dashboard -> Authentication -> Providers -> Email and turn OFF "Confirm email", then try again.'
    );
  }
  return new Error(message);
}

export async function registerWithEmail(
  fullName: string,
  email: string,
  password: string
): Promise<User | null> {
  const client = requireSupabase();
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName.trim(),
      },
    },
  });

  if (error) throw formatAuthError(error.message);

  if (data.user && data.session) {
    await client.from('profiles').upsert({
      id: data.user.id,
      full_name: fullName.trim(),
      email: data.user.email || email,
    });
  }

  return data.user;
}

export async function loginWithEmail(email: string, password: string): Promise<User | null> {
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw formatAuthError(error.message);
  return data.user;
}

export async function loginWithGoogle(): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/dashboard`,
    },
  });
  if (error) throw formatAuthError(error.message);
}

export async function resetPassword(email: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth`,
  });
  if (error) throw formatAuthError(error.message);
}

export async function logoutUser(): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function updateAuthDisplayName(fullName: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.auth.updateUser({
    data: { full_name: fullName.trim() },
  });
  if (error) throw new Error(error.message);
}

export async function getCurrentSession(): Promise<Session | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export function subscribeToAuthChanges(
  callback: (event: AuthChangeEvent, session: Session | null) => void
): () => void {
  if (!isSupabaseConfigured || !supabase) {
    return () => {};
  }
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(callback);
  return () => subscription.unsubscribe();
}
