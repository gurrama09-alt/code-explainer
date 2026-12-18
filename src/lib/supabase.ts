import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://wxjbcfigtxkubivnkwjz.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind4amJjZmlndHhrdWJpdm5rd2p6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1Nzk1MjEsImV4cCI6MjExMzE1NTUyMX0.PuCD3pDLnbTelR17tXsIT8E7cK0nhJ5LNU8z4Gb10fo';

const envUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const envAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const supabaseUrl =
  envUrl && !envUrl.includes('your-project-id') ? envUrl : DEFAULT_SUPABASE_URL;
const supabaseAnonKey =
  envAnonKey && !envAnonKey.startsWith('your_') ? envAnonKey : DEFAULT_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
