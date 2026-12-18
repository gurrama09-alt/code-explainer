import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  Bug,
  Copy,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  Code2,
  ChevronDown,
} from 'lucide-react';
import {
  SUPPORTED_LANGUAGES,
  type AIAnalysisResult,
  type AnalysisMode,
  type SupportedLanguage,
} from '../types';
import { SAMPLE_TEMPLATES } from '../data/sampleTemplates';
import { detectLanguageFromFilename, MONACO_LANGUAGE_MAP } from '../utils/languageMap';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { analyzeCodeWithAI } from '../services/aiService';
import { saveCodeExplanation } from '../services/databaseService';
import { AIResultsPanel } from '../components/AIResultsPanel';

interface LocationState {
  code?: string;
  language?: SupportedLanguage;
}

export function CodeExplainerPage() {
  const location = useLocation();
  const state = location.state as LocationState | null;

  const { settings, user } = useAuth();
  const { theme } = useTheme();
  const { showToast } = useToast();

  const defaultTemplate = SAMPLE_TEMPLATES[0]; // Python Add Two Numbers (Working)
  const [language, setLanguage] = useState<SupportedLanguage>(
    state?.language || settings?.preferredLanguage || 'Python'
  );
  const [code, setCode] = useState<string>(state?.code || defaultTemplate.code);
  const [activeMode, setActiveMode] = useState<AnalysisMode | null>(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state?.code) {
      setCode(state.code);
    }
    if (state?.language) {
      setLanguage(state.language);
    }
  }, [state]);

  const handleSelectTemplate = (templateId: string) => {
    const found = SAMPLE_TEMPLATES.find((t) => t.id === templateId);
    if (!found) return;
    setLanguage(found.language);
    setCode(found.code);
    setAnalysis(null);
    setErrorMsg(null);
    showToast(`Loaded template: ${found.title}`, 'info');
  };

  const handleCopyCode = async () => {
    if (!code.trim()) {
      showToast('Editor is empty.', 'warning');
      return;
    }
    try {
      await navigator.clipboard.writeText(code);
      showToast('Code copied to clipboard!', 'success');
    } catch {
      showToast('Failed to copy code.', 'error');
    }
  };

  const handleClearCode = () => {
    setCode('');
    setAnalysis(null);
    setErrorMsg(null);
    showToast('Editor cleared.', 'info');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 200_000) {
      showToast('File is too large. Please upload a file under 200 KB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setCode(content);
      const detected = detectLanguageFromFilename(file.name);
      if (detected) {
        setLanguage(detected);
      }
      setAnalysis(null);
      setErrorMsg(null);
      showToast(`Uploaded ${file.name}`, 'success');
    };
    reader.onerror = () => {
      showToast('Could not read the selected file.', 'error');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAnalyze = async (mode: AnalysisMode) => {
    if (!code.trim()) {
      showToast('Please enter or paste some code first.', 'warning');
      return;
    }

    setLoading(true);
    setActiveMode(mode);
    setErrorMsg(null);

    try {
      const result = await analyzeCodeWithAI({
        code,
        language,
        mode,
      });
      setAnalysis(result);

      if (user) {
        try {
          await saveCodeExplanation({
            userId: user.id,
            programmingLanguage: language,
            originalCode: code,
            analysis: result,
          });
          showToast('Analysis complete & saved to your history!', 'success');
        } catch (saveErr) {
          console.error('Failed to save to Supabase:', saveErr);
          showToast('Analysis complete (could not save to history).', 'warning');
        }
      } else {
        showToast('Analysis complete!', 'success');
      }

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to analyze code. Please try again.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Code2 className="h-7 w-7 text-indigo-500" />
            AI Code Explainer
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Write, paste, or upload code below and let Gemini AI explain every line in
            simple English.
          </p>
        </div>
      </div>

      {/* Editor Card */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-navy-900/60">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Language Selector */}
            <div className="relative">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
                aria-label="Programming language"
                className="appearance-none pl-3.5 pr-9 py-2 rounded-xl text-sm font-semibold bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
              <ChevronDown className="h-4 w-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Template Selector */}
            <div className="relative">
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    handleSelectTemplate(e.target.value);
                    e.target.value = '';
                  }
                }}
                aria-label="Load example template"
                className="appearance-none pl-3.5 pr-9 py-2 rounded-xl text-sm font-medium bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 max-w-[230px]"
              >
                <option value="" disabled>
                  Load Example Template...
                </option>
                {SAMPLE_TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.title}
                  </option>
                ))}
              </select>
              <ChevronDown className="h-4 w-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".py,.java,.c,.cpp,.cc,.js,.html,.css,.php,.sql,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-500/50 transition-colors"
            >
              <Upload className="h-3.5 w-3.5 text-indigo-500" />
              Upload File
            </button>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-500/50 transition-colors"
            >
              <Copy className="h-3.5 w-3.5 text-blue-500" />
              Copy Code
            </button>
            <button
              type="button"
              onClick={handleClearCode}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 hover:border-rose-500/50 text-rose-500 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        </div>

        {/* Monaco Editor */}
        <div className="h-[360px] sm:h-[420px] w-full">
          <Editor
            height="100%"
            language={MONACO_LANGUAGE_MAP[language]}
            theme={theme === 'dark' ? 'vs-dark' : 'light'}
            value={code}
            onChange={(val) => setCode(val ?? '')}
            options={{
              fontSize: 14,
              fontFamily: 'JetBrains Mono, Fira Code, monospace',
              minimap: { enabled: false },
              lineNumbers: 'on',
              autoIndent: 'full',
              formatOnPaste: true,
              scrollBeyondLastLine: false,
              wordWrap: 'on',
              padding: { top: 14, bottom: 14 },
              tabSize: 4,
            }}
          />
        </div>

        {/* Action Buttons */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-900/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleAnalyze('explain')}
              className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
            >
              {loading && activeMode === 'explain' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Explain Code
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleAnalyze('errors')}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 inline-flex items-center gap-2 transition-colors disabled:opacity-60"
            >
              {loading && activeMode === 'errors' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Bug className="h-4 w-4" />
              )}
              Find Errors
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => handleAnalyze('improve')}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 inline-flex items-center gap-2 transition-colors disabled:opacity-60"
            >
              {loading && activeMode === 'improve' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="h-4 w-4" />
              )}
              Improve Code
            </button>
          </div>

          <span className="text-xs text-slate-500 dark:text-slate-400">
            {code.split('\n').length} lines • {code.length} chars
          </span>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="glass-card rounded-2xl p-10 text-center space-y-3">
          <Loader2 className="h-9 w-9 animate-spin text-indigo-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Gemini AI is analyzing your {language} code...
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Breaking down every line in simple English, checking for syntax or logic
            issues, and preparing beginner-friendly examples.
          </p>
        </div>
      )}

      {/* Error Message */}
      {errorMsg && !loading && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 text-sm text-rose-600 dark:text-rose-300">
          <strong className="font-bold block mb-1">Could not complete analysis</strong>
          {errorMsg}
        </div>
      )}

      {/* AI Results */}
      {analysis && !loading && (
        <div ref={resultsRef}>
          <AIResultsPanel
            analysis={analysis}
            originalCode={code}
            language={language}
          />
        </div>
      )}
    </div>
  );
}
