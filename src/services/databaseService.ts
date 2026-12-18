import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  AIAnalysisResult,
  CodeExplanationRecord,
  LearningProgressRecord,
  LessonCompletionStatus,
  SupportedLanguage,
  UserProfile,
} from '../types';

const LOCAL_HISTORY_KEY = 'cea-local-history';
const LOCAL_PROGRESS_KEY = 'cea-local-progress';

function readLocalHistory(): CodeExplanationRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<CodeExplanationRecord & { createdAt: string }>;
    return parsed.map((item) => ({
      ...item,
      createdAt: new Date(item.createdAt),
    }));
  } catch {
    return [];
  }
}

function writeLocalHistory(records: CodeExplanationRecord[]): void {
  localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(records));
}

function readLocalProgress(): LearningProgressRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_PROGRESS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<LearningProgressRecord & { createdAt?: string }>;
    return parsed.map((item) => ({
      ...item,
      createdAt: item.createdAt ? new Date(item.createdAt) : undefined,
    }));
  } catch {
    return [];
  }
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  if (!isSupabaseConfigured || !supabase || userId === 'local-student') {
    return null;
  }
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, created_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return {
    uid: data.id,
    fullName: data.full_name || 'Student',
    email: data.email || '',
    photoURL: null,
    createdAt: data.created_at ? new Date(data.created_at) : undefined,
  };
}

export async function upsertUserProfile(profile: {
  uid: string;
  fullName: string;
  email: string;
}): Promise<void> {
  localStorage.setItem('cea-profile-name', profile.fullName);
  localStorage.setItem('cea-profile-email', profile.email);
  if (!isSupabaseConfigured || !supabase || profile.uid === 'local-student') {
    return;
  }
  const { error } = await supabase.from('profiles').upsert({
    id: profile.uid,
    full_name: profile.fullName,
    email: profile.email,
  });
  if (error) throw new Error(error.message);
}

export async function saveCodeExplanation(params: {
  userId: string;
  programmingLanguage: SupportedLanguage;
  originalCode: string;
  analysis: AIAnalysisResult;
}): Promise<string> {
  const localId = `exp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const newRecord: CodeExplanationRecord = {
    id: localId,
    userId: params.userId,
    codeTitle: params.analysis.codeTitle || `${params.programmingLanguage} Code Analysis`,
    programmingLanguage: params.programmingLanguage,
    originalCode: params.originalCode,
    codeOverview: params.analysis.codeOverview,
    lineByLineExplanation: params.analysis.lineByLineExplanation,
    errorsFound: params.analysis.errorsFound,
    noErrorsMessage: params.analysis.noErrorsMessage ?? null,
    correctedCode: params.analysis.correctedCode || '',
    changesSummary: params.analysis.changesSummary || [],
    improvementSuggestions: params.analysis.improvementSuggestions,
    programmingConcepts: params.analysis.programmingConcepts,
    analysisNote: params.analysis.analysisNote,
    createdAt: new Date(),
  };

  const existing = readLocalHistory();
  writeLocalHistory([newRecord, ...existing]);

  if (isSupabaseConfigured && supabase && params.userId !== 'local-student') {
    const { data, error } = await supabase
      .from('code_explanations')
      .insert({
        user_id: params.userId,
        code_title: newRecord.codeTitle,
        programming_language: params.programmingLanguage,
        original_code: params.originalCode,
        explanation: params.analysis,
        corrected_code: newRecord.correctedCode,
        errors_found: params.analysis.errorsFound?.length || 0,
      })
      .select('id')
      .single();

    if (!error && data?.id) return data.id;
  }

  return localId;
}

export async function getUserCodeExplanations(
  userId: string
): Promise<CodeExplanationRecord[]> {
  if (!isSupabaseConfigured || !supabase || userId === 'local-student') {
    return readLocalHistory();
  }

  const { data, error } = await supabase
    .from('code_explanations')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return readLocalHistory();

  return (data || []).map((row) => {
    const exp = (row.explanation || {}) as Partial<AIAnalysisResult>;
    return {
      id: row.id,
      userId: row.user_id,
      codeTitle: row.code_title || exp.codeTitle || 'Untitled Code',
      programmingLanguage: row.programming_language as SupportedLanguage,
      originalCode: row.original_code || '',
      codeOverview: exp.codeOverview || '',
      lineByLineExplanation: exp.lineByLineExplanation || [],
      errorsFound: exp.errorsFound || [],
      noErrorsMessage: exp.noErrorsMessage ?? null,
      correctedCode: row.corrected_code || exp.correctedCode || '',
      changesSummary: exp.changesSummary || [],
      improvementSuggestions: exp.improvementSuggestions || [],
      programmingConcepts: exp.programmingConcepts || [],
      analysisNote: exp.analysisNote || '',
      createdAt: new Date(row.created_at),
    };
  });
}

export async function deleteCodeExplanation(explanationId: string): Promise<void> {
  const updated = readLocalHistory().filter((item) => item.id !== explanationId);
  writeLocalHistory(updated);

  if (isSupabaseConfigured && supabase && !explanationId.startsWith('exp-')) {
    await supabase.from('code_explanations').delete().eq('id', explanationId);
  }
}

export async function getLearningProgress(
  userId: string
): Promise<LearningProgressRecord[]> {
  if (!isSupabaseConfigured || !supabase || userId === 'local-student') {
    return readLocalProgress();
  }

  const { data, error } = await supabase
    .from('learning_progress')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return readLocalProgress();

  return (data || []).map((row) => ({
    id: row.id,
    userId: row.user_id,
    topic: row.topic,
    programmingLanguage: '',
    completionStatus: row.completion_status as LessonCompletionStatus,
    createdAt: row.created_at ? new Date(row.created_at) : undefined,
  }));
}

export async function upsertLearningProgress(params: {
  userId: string;
  topic: string;
  completionStatus: LessonCompletionStatus;
}): Promise<void> {
  const current = readLocalProgress().filter((item) => item.topic !== params.topic);
  const nextRecord: LearningProgressRecord = {
    id: `prog-${params.topic}`,
    userId: params.userId,
    topic: params.topic,
    programmingLanguage: '',
    completionStatus: params.completionStatus,
    createdAt: new Date(),
  };
  localStorage.setItem(LOCAL_PROGRESS_KEY, JSON.stringify([nextRecord, ...current]));

  if (isSupabaseConfigured && supabase && params.userId !== 'local-student') {
    await supabase.from('learning_progress').upsert(
      {
        user_id: params.userId,
        topic: params.topic,
        completion_status: params.completionStatus,
      },
      { onConflict: 'user_id,topic' }
    );
  }
}
