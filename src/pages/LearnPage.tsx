import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Code2,
  HelpCircle,
  Play,
  Terminal,
} from 'lucide-react';
import { LEARNING_LESSONS } from '../data/learningLessons';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { getLearningProgress, upsertLearningProgress } from '../services/databaseService';
import type { LearningLesson, LessonCompletionStatus } from '../types';

export function LearnPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [selectedLesson, setSelectedLesson] = useState<LearningLesson>(LEARNING_LESSONS[0]);
  const [statusMap, setStatusMap] = useState<Record<string, LessonCompletionStatus>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  useEffect(() => {
    let active = true;
    async function loadProgress() {
      const uid = user?.id || 'local-student';
      try {
        const records = await getLearningProgress(uid);
        if (active) {
          const map: Record<string, LessonCompletionStatus> = {};
          for (const rec of records) {
            map[rec.topic] = rec.completionStatus;
          }
          setStatusMap(map);
        }
      } catch (err) {
        console.error('Failed to load learning progress:', err);
      }
    }
    loadProgress();
    return () => {
      active = false;
    };
  }, [user]);

  const categories = ['All', ...Array.from(new Set(LEARNING_LESSONS.map((l) => l.category)))];

  const visibleLessons = LEARNING_LESSONS.filter(
    (l) => categoryFilter === 'All' || l.category === categoryFilter
  );

  const handleToggleComplete = async (lesson: LearningLesson) => {
    const uid = user?.id || 'local-student';
    const current = statusMap[lesson.title] || 'not_started';
    const next: LessonCompletionStatus =
      current === 'completed' ? 'in_progress' : 'completed';

    setStatusMap((prev) => ({ ...prev, [lesson.title]: next }));
    try {
      await upsertLearningProgress({
        userId: uid,
        topic: lesson.title,
        completionStatus: next,
      });
      showToast(
        next === 'completed'
          ? `Marked "${lesson.title}" as completed!`
          : `Updated "${lesson.title}" to in progress.`,
        'success'
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not update progress.',
        'error'
      );
    }
  };

  const handleTryInExplainer = () => {
    navigate('/explainer', {
      state: {
        code: selectedLesson.exercise.starterCode,
        language: selectedLesson.exercise.language,
      },
    });
  };

  const isCompleted = statusMap[selectedLesson.title] === 'completed';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
          <BookOpen className="h-7 w-7 text-indigo-500" />
          Learn Programming
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Beginner-friendly lessons with clear examples, expected outputs, and practice
          questions.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              categoryFilter === cat
                ? 'gradient-btn'
                : 'bg-white dark:bg-navy-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Lessons List */}
        <div className="lg:col-span-4 space-y-2.5">
          {visibleLessons.map((lesson) => {
            const active = selectedLesson.id === lesson.id;
            const done = statusMap[lesson.title] === 'completed';
            return (
              <button
                key={lesson.id}
                onClick={() => setSelectedLesson(lesson)}
                className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                  active
                    ? 'bg-gradient-to-r from-blue-600/15 to-purple-600/15 border-indigo-500/40 shadow-md'
                    : 'glass-card hover:border-indigo-500/30'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-500">
                      {lesson.language}
                    </span>
                    {done && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                  </div>
                  <h3 className="text-sm font-bold mt-1.5 text-slate-900 dark:text-white truncate">
                    {lesson.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                    {lesson.summary}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
              </button>
            );
          })}
        </div>

        {/* Selected Lesson Content */}
        <div className="lg:col-span-8 space-y-5">
          <div className="glass-card rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                  <span className="font-semibold text-indigo-500">
                    {selectedLesson.category}
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {selectedLesson.duration}
                  </span>
                  <span>•</span>
                  <span>{selectedLesson.level}</span>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {selectedLesson.title}
                </h2>
              </div>

              <button
                onClick={() => handleToggleComplete(selectedLesson)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors shrink-0 ${
                  isCompleted
                    ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                    : 'bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500/40'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isCompleted ? 'Completed' : 'Mark as Completed'}
              </button>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Simple Explanation
              </h3>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                {selectedLesson.explanation}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Example Code
              </h3>
              <pre className="p-4 rounded-xl bg-[#0B1120] text-slate-100 font-mono text-xs sm:text-sm overflow-x-auto border border-slate-800">
                {selectedLesson.exampleCode}
              </pre>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
                <Terminal className="h-4 w-4 text-emerald-500" />
                Expected Output
              </h3>
              <pre className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-mono text-xs sm:text-sm whitespace-pre-wrap">
                {selectedLesson.expectedOutput}
              </pre>
            </div>

            {/* Practice Questions */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
                <HelpCircle className="h-4 w-4 text-amber-500" />
                Practice Questions
              </h3>
              <div className="space-y-3">
                {selectedLesson.practiceQuestions.map((q, idx) => {
                  const key = `${selectedLesson.id}-${idx}`;
                  const revealed = Boolean(revealedAnswers[key]);
                  return (
                    <div
                      key={key}
                      className="rounded-xl border border-slate-200/80 dark:border-slate-700/60 bg-slate-50/70 dark:bg-navy-900/70 p-4"
                    >
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Q{idx + 1}: {q.question}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Hint: {q.hint}
                      </p>
                      {revealed ? (
                        <p className="text-sm text-emerald-600 dark:text-emerald-400 mt-2 font-medium">
                          Answer: {q.answer}
                        </p>
                      ) : (
                        <button
                          onClick={() =>
                            setRevealedAnswers((prev) => ({ ...prev, [key]: true }))
                          }
                          className="mt-2 text-xs font-semibold text-indigo-500 hover:underline"
                        >
                          Show Answer
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Beginner Exercise */}
            <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                  <Code2 className="h-4 w-4" />
                  Beginner Exercise
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-1">
                  {selectedLesson.exercise.prompt}
                </p>
              </div>
              <button
                onClick={handleTryInExplainer}
                className="gradient-btn px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
              >
                <Play className="h-3.5 w-3.5" />
                Try in Code Explainer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
