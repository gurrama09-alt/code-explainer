import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Bug,
  Code2,
  History,
  Loader2,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getLearningProgress, getUserCodeExplanations } from '../services/databaseService';
import { LEARNING_LESSONS } from '../data/learningLessons';
import type { CodeExplanationRecord, LearningProgressRecord } from '../types';

export function DashboardPage() {
  const { user, profile } = useAuth();
  const [explanations, setExplanations] = useState<CodeExplanationRecord[]>([]);
  const [progress, setProgress] = useState<LearningProgressRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      const uid = user?.id || 'local-student';
      try {
        const [expData, progData] = await Promise.all([
          getUserCodeExplanations(uid),
          getLearningProgress(uid),
        ]);
        if (active) {
          setExplanations(expData);
          setProgress(progData);
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, [user]);

  const totalExplanations = explanations.length;
  const totalErrorsDetected = explanations.reduce(
    (sum, item) => sum + (item.errorsFound?.length || 0),
    0
  );
  const completedLessons = progress.filter(
    (p) => p.completionStatus === 'completed'
  ).length;
  const progressPercent = Math.round(
    (completedLessons / Math.max(LEARNING_LESSONS.length, 1)) * 100
  );

  const firstName = (
    profile?.fullName ||
    (user?.user_metadata?.full_name as string | undefined) ||
    'Student'
  ).split(' ')[0];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="glass-card rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-500/15 blur-2xl pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            Ready to learn
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Welcome back, {firstName}!
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1.5 max-w-xl">
            Paste any code snippet into the AI Code Explainer to get simple English
            line-by-line explanations, bug detection, and beginner-friendly fixes.
          </p>
        </div>

        <Link
          to="/explainer"
          className="relative z-10 gradient-btn px-6 py-3.5 rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2 shrink-0"
        >
          <Code2 className="h-4 w-4" />
          Quick Explain Code
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Explanations
            </span>
            <div className="p-2 rounded-xl bg-blue-500/15 text-blue-500">
              <Code2 className="h-5 w-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold mt-3 text-slate-900 dark:text-white">
            {loading ? '—' : totalExplanations}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Saved in your cloud history
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Errors Detected
            </span>
            <div className="p-2 rounded-xl bg-rose-500/15 text-rose-500">
              <Bug className="h-5 w-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold mt-3 text-slate-900 dark:text-white">
            {loading ? '—' : totalErrorsDetected}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Syntax &amp; logic issues caught
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Learning Progress
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-500">
              <BookOpen className="h-5 w-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold mt-3 text-slate-900 dark:text-white">
            {loading ? '—' : `${progressPercent}%`}
          </p>
          <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-navy-900 mt-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            {completedLessons} of {LEARNING_LESSONS.length} lessons completed
          </p>
        </div>
      </div>

      {/* Recent Code Analysis */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-indigo-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Recent Code Analysis
            </h2>
          </div>
          <Link
            to="/history"
            className="text-xs font-semibold text-indigo-500 hover:underline inline-flex items-center gap-1"
          >
            View All History
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="py-10 flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
          </div>
        ) : explanations.length === 0 ? (
          <div className="text-center py-10 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
            <Code2 className="h-8 w-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              No code explanations yet.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Head over to the Code Explainer to analyze your first program!
            </p>
            <Link
              to="/explainer"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl gradient-btn text-xs font-semibold"
            >
              Explain Your First Code
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {explanations.slice(0, 5).map((item) => (
              <Link
                key={item.id}
                to="/history"
                state={{ selectedId: item.id }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700/60 bg-slate-50/70 dark:bg-navy-900/70 hover:border-indigo-500/40 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                      {item.programmingLanguage}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {item.codeTitle}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                    {item.codeOverview}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {item.errorsFound.length > 0 ? (
                    <span className="text-xs font-semibold text-rose-500 bg-rose-500/10 px-2.5 py-1 rounded-lg">
                      {item.errorsFound.length} error
                      {item.errorsFound.length > 1 ? 's' : ''}
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Clean
                    </span>
                  )}
                  <span className="text-xs text-slate-400">
                    {item.createdAt.toLocaleDateString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
