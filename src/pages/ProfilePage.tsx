import React, { useEffect, useState } from 'react';
import { Loader2, Mail, Save, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { updateAuthDisplayName } from '../services/authService';
import { upsertUserProfile } from '../services/databaseService';

export function ProfilePage() {
  const { user, profile, refreshUserData } = useAuth();
  const { showToast } = useToast();

  const initialName =
    profile?.fullName ||
    (user?.user_metadata?.full_name as string | undefined) ||
    '';
  const [fullName, setFullName] = useState(initialName);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(
      profile?.fullName ||
        (user?.user_metadata?.full_name as string | undefined) ||
        ''
    );
  }, [profile, user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !fullName.trim()) {
      showToast('Please enter a valid name.', 'warning');
      return;
    }

    setSaving(true);
    try {
      await updateAuthDisplayName(fullName);
      await upsertUserProfile({
        uid: user.id,
        fullName: fullName.trim(),
        email: user.email || '',
      });
      await refreshUserData();
      showToast('Profile updated successfully!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const avatarUrl =
    profile?.photoURL ||
    (user?.user_metadata?.avatar_url as string | undefined) ||
    null;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
          <UserIcon className="h-7 w-7 text-indigo-500" />
          My Profile
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage your Supabase account details and display name.
        </p>
      </div>

      <form onSubmit={handleSave} className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={fullName}
              className="h-16 w-16 rounded-2xl object-cover ring-2 ring-indigo-500/40"
            />
          ) : (
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-xl font-bold text-white">
              {(fullName || 'S')[0].toUpperCase()}
            </div>
          )}
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {fullName || 'Student'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {user?.email}
            </p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Full Name
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-100 dark:bg-navy-900/50 border border-slate-200 dark:border-slate-800 text-sm text-slate-500 cursor-not-allowed"
            />
          </div>
        </div>

        <div className="rounded-xl bg-slate-100/80 dark:bg-navy-900/70 p-3.5 flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
          <span>
            User ID: <code className="font-mono">{user?.id}</code>
          </span>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Changes
        </button>
      </form>
    </div>
  );
}
