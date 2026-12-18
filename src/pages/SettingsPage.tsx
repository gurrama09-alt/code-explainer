import React, { useEffect, useState } from 'react';
import { Loader2, Moon, Save, Settings, Sun } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../contexts/ToastContext';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '../types';

export function SettingsPage() {
  const { settings, refreshUserData } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();

  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>(
    settings?.preferredLanguage || 'Python'
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings?.preferredLanguage) {
      setPreferredLanguage(settings.preferredLanguage);
    }
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      localStorage.setItem('cea-preferred-language', preferredLanguage);
      await refreshUserData();
      showToast('Preferences saved!', 'success');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
          <Settings className="h-7 w-7 text-indigo-500" />
          Settings
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Customize your theme and default programming language.
        </p>
      </div>

      <form onSubmit={handleSave} className="glass-card rounded-2xl p-6 space-y-6">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            Appearance Theme
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`p-4 rounded-xl border flex items-center gap-3 transition-all ${
                theme === 'dark'
                  ? 'border-indigo-500 bg-indigo-500/15 text-indigo-400'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900'
              }`}
            >
              <Moon className="h-5 w-5" />
              <div className="text-left">
                <p className="text-sm font-bold">Dark Navy</p>
                <p className="text-xs opacity-75">Easy on the eyes</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`p-4 rounded-xl border flex items-center gap-3 transition-all ${
                theme === 'light'
                  ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900'
              }`}
            >
              <Sun className="h-5 w-5" />
              <div className="text-left">
                <p className="text-sm font-bold">Light Mode</p>
                <p className="text-xs opacity-75">Bright &amp; crisp</p>
              </div>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            Default Programming Language
          </label>
          <select
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value as SupportedLanguage)}
            className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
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
          Save Preferences
        </button>
      </form>
    </div>
  );
}
