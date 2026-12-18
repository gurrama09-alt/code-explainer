import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Code2,
  History,
  Loader2,
  Search,
  Trash2,
  Eye,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { deleteCodeExplanation, getUserCodeExplanations } from '../services/databaseService';
import { SUPPORTED_LANGUAGES, type CodeExplanationRecord } from '../types';
import { AIResultsPanel } from '../components/AIResultsPanel';

export function HistoryPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const initialSelectedId = (location.state as { selectedId?: string } | null)?.selectedId;

  const [records, setRecords] = useState<CodeExplanationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState<string>('ALL');
  const [selectedRecord, setSelectedRecord] = useState<CodeExplanationRecord | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadHistory() {
      const uid = user?.id || 'local-student';
      try {
        const data = await getUserCodeExplanations(uid);
        if (active) {
          setRecords(data);
          if (initialSelectedId) {
            const match = data.find((r) => r.id === initialSelectedId);
            if (match) setSelectedRecord(match);
          }
        }
      } catch (err) {
        console.error('Failed to load history:', err);
        showToast('Could not load explanation history.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHistory();
    return () => {
      active = false;
    };
  }, [user, initialSelectedId, showToast]);

  const filteredRecords = useMemo(() => {
    return records.filter((item) => {
      const matchesLang =
        languageFilter === 'ALL' || item.programmingLanguage === languageFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.codeTitle.toLowerCase().includes(q) ||
        item.codeOverview.toLowerCase().includes(q) ||
        item.originalCode.toLowerCase().includes(q);
      return matchesLang && matchesSearch;
    });
  }, [records, languageFilter, searchQuery]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteCodeExplanation(id);
      setRecords((prev) => prev.filter((item) => item.id !== id));
      if (selectedRecord?.id === id) {
        setSelectedRecord(null);
      }
      showToast('Explanation deleted from history.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete item.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  if (selectedRecord) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setSelectedRecord(null)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-500/50 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to History
          </button>

          <button
            onClick={() =>
              navigate('/explainer', {
                state: {
                  code: selectedRecord.originalCode,
                  language: selectedRecord.programmingLanguage,
                },
              })
            }
            className="gradient-btn px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
          >
            <Code2 className="h-4 w-4" />
            Open in Code Explainer
          </button>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Original Submitted Code ({selectedRecord.programmingLanguage})
          </p>
          <pre className="p-4 rounded-xl bg-[#0B1120] text-slate-100 font-mono text-xs sm:text-sm overflow-x-auto border border-slate-800">
            {selectedRecord.originalCode}
          </pre>
        </div>

        <AIResultsPanel
          analysis={{
            codeTitle: selectedRecord.codeTitle,
            codeOverview: selectedRecord.codeOverview,
            lineByLineExplanation: selectedRecord.lineByLineExplanation,
            errorsFound: selectedRecord.errorsFound,
            noErrorsMessage: selectedRecord.noErrorsMessage,
            correctedCode: selectedRecord.correctedCode,
            changesSummary: selectedRecord.changesSummary || [],
            improvementSuggestions: selectedRecord.improvementSuggestions,
            programmingConcepts: selectedRecord.programmingConcepts,
            analysisNote:
              selectedRecord.analysisNote ||
              'Loaded from your saved Supabase explanation history.',
          }}
          originalCode={selectedRecord.originalCode}
          language={selectedRecord.programmingLanguage}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
          <History className="h-7 w-7 text-indigo-500" />
          My Explanation History
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Search, filter, and revisit all your previous Gemini AI code explanations.
        </p>
      </div>

      {/* Search and Filter Bar */}
      <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, overview, or code..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={languageFilter}
          onChange={(e) => setLanguageFilter(e.target.value)}
          aria-label="Filter by programming language"
          className="px-4 py-2.5 rounded-xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="ALL">All Languages</option>
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang} value={lang}>
              {lang}
            </option>
          ))}
        </select>
      </div>

      {/* History List */}
      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <History className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No matching explanations found
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {records.length === 0
              ? 'Analyze your first code snippet in the Code Explainer to save it here.'
              : 'Try adjusting your search query or language filter.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredRecords.map((item) => (
            <div
              key={item.id}
              className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                    {item.programmingLanguage}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    {item.createdAt.toLocaleString()}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                  {item.codeTitle}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                  {item.codeOverview}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setSelectedRecord(item)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/25 transition-colors"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View Details
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  disabled={deletingId === item.id}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-colors disabled:opacity-50"
                  aria-label="Delete explanation"
                >
                  {deletingId === item.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
