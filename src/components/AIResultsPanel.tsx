import { useMemo } from 'react';
import {
  BookOpen,
  CheckCircle2,
  AlertOctagon,
  AlertTriangle,
  Copy,
  Download,
  FileDown,
  Lightbulb,
  Sparkles,
  Wrench,
  ListOrdered,
  Info,
} from 'lucide-react';
import type { AIAnalysisResult, SupportedLanguage } from '../types';
import { FILE_EXTENSION_MAP } from '../utils/languageMap';
import { exportExplanationToPDF } from '../utils/pdfExport';
import { useToast } from '../contexts/ToastContext';

interface AIResultsPanelProps {
  analysis: AIAnalysisResult;
  originalCode: string;
  language: SupportedLanguage;
}

export function AIResultsPanel({ analysis, originalCode, language }: AIResultsPanelProps) {
  const { showToast } = useToast();

  const originalLinesSet = useMemo(() => {
    return new Set(originalCode.split('\n').map((l) => l.trimEnd()));
  }, [originalCode]);

  const correctedLines = useMemo(() => {
    return (analysis.correctedCode || '').split('\n');
  }, [analysis.correctedCode]);

  const handleCopyCorrected = async () => {
    try {
      await navigator.clipboard.writeText(analysis.correctedCode);
      showToast('Corrected code copied to clipboard!', 'success');
    } catch {
      showToast('Could not copy to clipboard.', 'error');
    }
  };

  const handleDownloadCorrected = () => {
    const ext = FILE_EXTENSION_MAP[language] || 'txt';
    const blob = new Blob([analysis.correctedCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `corrected-code.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded corrected-code.${ext}`, 'success');
  };

  const handleDownloadPDF = () => {
    exportExplanationToPDF({ language, originalCode, analysis });
    showToast('Explanation exported as PDF!', 'success');
  };

  const hasErrors = analysis.errorsFound && analysis.errorsFound.length > 0;

  return (
    <div className="space-y-6">
      {/* Top Summary Bar */}
      <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Analysis Complete
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25">
              {language}
            </span>
            {hasErrors ? (
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
                {analysis.errorsFound.length} Issue{analysis.errorsFound.length > 1 ? 's' : ''} Found
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                No Errors Detected
              </span>
            )}
          </div>
          <h2 className="text-xl font-bold mt-2 text-slate-900 dark:text-white">
            {analysis.codeTitle}
          </h2>
        </div>

        <button
          onClick={handleDownloadPDF}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 hover:border-indigo-500/50 text-slate-700 dark:text-slate-200 transition-all shrink-0"
        >
          <FileDown className="h-4 w-4 text-indigo-500" />
          Download PDF
        </button>
      </div>

      {/* SECTION A: CODE OVERVIEW */}
      <section className="glass-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="p-2 rounded-xl bg-blue-500/15 text-blue-500">
            <Sparkles className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            A. Code Overview
          </h3>
        </div>
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
          {analysis.codeOverview}
        </p>
      </section>

      {/* SECTION B: LINE-BY-LINE EXPLANATION */}
      <section className="glass-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-500">
            <ListOrdered className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            B. Line-by-Line Explanation
          </h3>
        </div>

        <div className="space-y-3">
          {analysis.lineByLineExplanation.map((item, idx) => (
            <div
              key={`${item.lineNumber}-${idx}`}
              className="rounded-xl border border-slate-200/80 dark:border-slate-700/60 bg-slate-50/70 dark:bg-navy-900/70 p-4"
            >
              <div className="flex flex-wrap items-center gap-2.5 mb-2">
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25">
                  Line {item.lineNumber}
                </span>
                <code className="text-xs sm:text-sm font-mono px-2.5 py-1 rounded-lg bg-slate-900 text-sky-300 overflow-x-auto max-w-full">
                  {item.originalCode || '(blank line)'}
                </code>
              </div>
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                {item.explanation}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                <span className="font-semibold text-indigo-500 dark:text-indigo-400">
                  Purpose:
                </span>{' '}
                {item.purpose}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION C: ERROR DETECTION */}
      <section className="glass-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <div
            className={`p-2 rounded-xl ${
              hasErrors
                ? 'bg-rose-500/15 text-rose-500'
                : 'bg-emerald-500/15 text-emerald-500'
            }`}
          >
            {hasErrors ? (
              <AlertOctagon className="h-5 w-5" />
            ) : (
              <CheckCircle2 className="h-5 w-5" />
            )}
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            C. Error Detection
          </h3>
        </div>

        {!hasErrors ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                No Obvious Errors Detected
              </p>
              <p className="text-sm text-emerald-700/80 dark:text-emerald-200/80 mt-0.5">
                {analysis.noErrorsMessage ||
                  'Your code looks syntactically valid and free of obvious logical issues.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {analysis.errorsFound.map((err, idx) => {
              const isSyntax = err.severity === 'syntax_error';
              return (
                <div
                  key={idx}
                  className={`rounded-xl border p-4 ${
                    isSyntax
                      ? 'border-rose-500/35 bg-rose-500/10'
                      : 'border-amber-500/35 bg-amber-500/10'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    {isSyntax ? (
                      <AlertOctagon className="h-4 w-4 text-rose-500" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-amber-500" />
                    )}
                    <span
                      className={`text-xs font-bold uppercase px-2 py-0.5 rounded-md ${
                        isSyntax
                          ? 'bg-rose-500/20 text-rose-600 dark:text-rose-300'
                          : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {err.severity.replace('_', ' ')}
                    </span>
                    {err.lineNumber && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-900/10 dark:bg-white/10">
                        Line {err.lineNumber}
                      </span>
                    )}
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {err.title}
                    </h4>
                  </div>

                  <div className="space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                    <p>
                      <span className="font-semibold">Problem:</span> {err.description}
                    </p>
                    <p>
                      <span className="font-semibold">Why it occurs:</span> {err.whyItOccurs}
                    </p>
                    <p>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        How to fix:
                      </span>{' '}
                      {err.howToFix}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION D: CORRECTED CODE */}
      <section className="glass-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-500">
              <Wrench className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              D. Corrected Code
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyCorrected}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-navy-900 hover:bg-slate-200 dark:hover:bg-navy-700 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy Code
            </button>
            <button
              onClick={handleDownloadCorrected}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/25 border border-indigo-500/30 transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </button>
          </div>
        </div>

        <div className="rounded-xl overflow-hidden border border-slate-800 bg-[#0B1120] font-mono text-xs sm:text-sm">
          {correctedLines.map((line, i) => {
            const isModified =
              line.trim().length > 0 && !originalLinesSet.has(line.trimEnd());
            return (
              <div
                key={i}
                className={`flex px-3 py-1 ${
                  isModified
                    ? 'bg-emerald-500/15 border-l-2 border-emerald-400'
                    : ''
                }`}
              >
                <span className="w-8 shrink-0 select-none text-slate-500 text-right pr-3">
                  {i + 1}
                </span>
                <pre className="text-slate-100 whitespace-pre-wrap break-all flex-1">
                  {line || ' '}
                </pre>
              </div>
            );
          })}
        </div>

        {analysis.changesSummary && analysis.changesSummary.length > 0 && (
          <div className="mt-4 rounded-xl bg-slate-100/80 dark:bg-navy-900/70 border border-slate-200 dark:border-slate-800 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              What Was Changed
            </p>
            <ul className="list-disc list-inside space-y-1 text-sm text-slate-700 dark:text-slate-300">
              {analysis.changesSummary.map((change, idx) => (
                <li key={idx}>{change}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* SECTION E: IMPROVEMENT SUGGESTIONS */}
      <section className="glass-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="p-2 rounded-xl bg-amber-500/15 text-amber-500">
            <Lightbulb className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            E. Improvement Suggestions
          </h3>
        </div>

        {analysis.improvementSuggestions.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Your code is already clean and follows beginner-friendly practices.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {analysis.improvementSuggestions.map((sug, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200/80 dark:border-slate-700/60 bg-slate-50/70 dark:bg-navy-900/70 p-4"
              >
                <span className="inline-block text-[11px] font-bold uppercase px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-300 mb-2">
                  {sug.category.replace('_', ' ')}
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {sug.title}
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {sug.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION F: LEARN THE CONCEPTS */}
      <section className="glass-card rounded-2xl p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="p-2 rounded-xl bg-purple-500/15 text-purple-500">
            <BookOpen className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            F. Learn the Concepts
          </h3>
        </div>

        <div className="space-y-3">
          {analysis.programmingConcepts.map((concept, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200/80 dark:border-slate-700/60 bg-slate-50/70 dark:bg-navy-900/70 p-4"
            >
              <h4 className="text-sm font-bold text-purple-600 dark:text-purple-300">
                {concept.concept}
              </h4>
              <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">
                {concept.explanation}
              </p>
              {concept.example && (
                <pre className="mt-2.5 p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-xs overflow-x-auto">
                  {concept.example}
                </pre>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Static analysis disclaimer */}
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
        <Info className="h-4 w-4 shrink-0 text-blue-400" />
        <span>
          {analysis.analysisNote ||
            'Note: Code was analyzed statically by Gemini AI and was not executed on a live runtime.'}
        </span>
      </div>
    </div>
  );
}
